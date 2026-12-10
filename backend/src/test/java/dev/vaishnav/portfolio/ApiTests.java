package dev.vaishnav.portfolio;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

@SpringBootTest
@AutoConfigureMockMvc
class ApiTests {
    @Autowired MockMvc mvc;

    private static final String VALID = "{\"name\":\"Ada\",\"email\":\"ada@example.com\",\"message\":\"Hello there\"}";

    private static MockHttpServletRequestBuilder contactFrom(String addr, String body) {
        return post("/api/contact").contentType(MediaType.APPLICATION_JSON).content(body)
                .with(r -> { r.setRemoteAddr(addr); return r; });
    }

    @Test
    void contactAcceptsValidMessage() throws Exception {
        mvc.perform(contactFrom("10.1.0.1", VALID)).andExpect(status().isCreated());
    }

    @Test
    void contactRejectsBadEmail() throws Exception {
        mvc.perform(contactFrom("10.1.0.2", "{\"name\":\"Ada\",\"email\":\"nope\",\"message\":\"Hello there\"}"))
            .andExpect(status().isBadRequest());
    }

    @Test
    void contactRejectsControlCharactersInName() throws Exception {
        mvc.perform(contactFrom("10.1.0.3", "{\"name\":\"Ada\\r\\nBcc: x@y.z\",\"email\":\"ada@example.com\",\"message\":\"Hello there\"}"))
            .andExpect(status().isBadRequest());
    }

    @Test
    void contactRejectsOversizedMessageAndWrongTypes() throws Exception {
        mvc.perform(contactFrom("10.1.0.4", "{\"name\":\"A\",\"email\":\"a@b.co\",\"message\":\"" + "x".repeat(3001) + "\"}"))
            .andExpect(status().isBadRequest());
        mvc.perform(contactFrom("10.1.0.4", "{\"name\":{\"a\":1},\"email\":[\"a@b.co\"],\"message\":5}"))
            .andExpect(status().isBadRequest());
    }

    @Test
    void contactIsLimitedToFivePerClientAndForgedForwardHeaderDoesNotHelp() throws Exception {
        for (int i = 0; i < 5; i++) mvc.perform(contactFrom("10.2.0.1", VALID)).andExpect(status().isCreated());
        mvc.perform(contactFrom("10.2.0.1", VALID).header("X-Forwarded-For", "1.2.3.4").header("X-Client-IP", "5.6.7.8"))
            .andExpect(status().isTooManyRequests())
            .andExpect(header().exists("Retry-After"));
        mvc.perform(contactFrom("10.2.0.2", VALID)).andExpect(status().isCreated());
    }

    @Test
    void visitCounterIncrementsAndIsLimited() throws Exception {
        for (int i = 0; i < 30; i++) {
            mvc.perform(post("/api/stats/visit").with(r -> { r.setRemoteAddr("10.3.0.1"); return r; }))
                .andExpect(status().isOk()).andExpect(jsonPath("$.visits").isNumber());
        }
        mvc.perform(post("/api/stats/visit").with(r -> { r.setRemoteAddr("10.3.0.1"); return r; }))
            .andExpect(status().isTooManyRequests());
        mvc.perform(get("/api/stats")).andExpect(status().isOk());
    }

    @Test
    void rootAnswersWithAServiceMessageInsteadOfAWhitelabelPage() throws Exception {
        mvc.perform(get("/"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.service").value("portfolio-api"))
            .andExpect(jsonPath("$.status").value("running"));
    }

    @Test
    void responsesCarrySecurityHeaders() throws Exception {
        mvc.perform(get("/api/stats"))
            .andExpect(header().string("X-Content-Type-Options", "nosniff"))
            .andExpect(header().string("X-Frame-Options", "DENY"))
            .andExpect(header().string("Cache-Control", "no-store"))
            .andExpect(header().string("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'"));
    }

    @Test
    void onlyHealthIsExposedAndErrorsLeakNothing() throws Exception {
        mvc.perform(get("/actuator/health")).andExpect(status().isOk()).andExpect(jsonPath("$.components").doesNotExist());
        mvc.perform(get("/actuator/env")).andExpect(status().isNotFound());
        mvc.perform(get("/actuator/heapdump")).andExpect(status().isNotFound());
        mvc.perform(get("/h2-console")).andExpect(status().isNotFound());
        mvc.perform(post("/api/contact").contentType(MediaType.APPLICATION_JSON).content("{bad")
                .with(r -> { r.setRemoteAddr("10.1.0.9"); return r; }))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.trace").doesNotExist());
    }
}
