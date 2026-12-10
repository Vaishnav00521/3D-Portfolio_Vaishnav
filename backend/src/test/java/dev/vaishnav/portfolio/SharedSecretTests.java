package dev.vaishnav.portfolio;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

@SpringBootTest(properties = "portfolio.shared-secret=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa")
@AutoConfigureMockMvc
class SharedSecretTests {
    @Autowired MockMvc mvc;

    private static final String VALID = "{\"name\":\"Ada\",\"email\":\"ada@example.com\",\"message\":\"Hello there\"}";
    private static final String KEY = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";

    private static MockHttpServletRequestBuilder contact(String addr) {
        return post("/api/contact").contentType(MediaType.APPLICATION_JSON).content(VALID)
                .with(r -> { r.setRemoteAddr(addr); return r; });
    }

    @Test
    void contactWithoutOrWithWrongKeyIsRefused() throws Exception {
        mvc.perform(contact("10.4.0.1")).andExpect(status().isUnauthorized());
        mvc.perform(contact("10.4.0.1").header("X-Portfolio-Key", "wrong")).andExpect(status().isUnauthorized());
    }

    @Test
    void contactWithKeyIsAcceptedAndForwardedAddressIsUsedForLimiting() throws Exception {
        // The Next.js server always connects from the same address; the visitor address arrives in X-Client-IP.
        for (int i = 0; i < 5; i++) {
            mvc.perform(contact("10.4.0.2").header("X-Portfolio-Key", KEY).header("X-Client-IP", "203.0.113.7"))
                .andExpect(status().isCreated());
        }
        mvc.perform(contact("10.4.0.2").header("X-Portfolio-Key", KEY).header("X-Client-IP", "203.0.113.7"))
            .andExpect(status().isTooManyRequests());
        mvc.perform(contact("10.4.0.2").header("X-Portfolio-Key", KEY).header("X-Client-IP", "203.0.113.8"))
            .andExpect(status().isCreated());
    }

    @Test
    void forwardedAddressWithoutKeyIsIgnored() throws Exception {
        // Visit counter is public, so no key is needed, but X-Client-IP must not be believed without the key.
        for (int i = 0; i < 30; i++) {
            mvc.perform(post("/api/stats/visit").header("X-Client-IP", "9.9.9." + i).with(r -> { r.setRemoteAddr("10.4.0.3"); return r; }))
                .andExpect(status().isOk());
        }
        mvc.perform(post("/api/stats/visit").header("X-Client-IP", "9.9.9.200").with(r -> { r.setRemoteAddr("10.4.0.3"); return r; }))
            .andExpect(status().isTooManyRequests());
    }
}
