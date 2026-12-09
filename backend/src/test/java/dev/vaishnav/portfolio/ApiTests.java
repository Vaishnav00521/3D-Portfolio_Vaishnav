package dev.vaishnav.portfolio;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class ApiTests {
    @Autowired MockMvc mvc;

    @Test
    void contactAcceptsValidMessage() throws Exception {
        mvc.perform(post("/api/contact").contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"Ada\",\"email\":\"ada@example.com\",\"message\":\"Hello there\"}"))
            .andExpect(status().isCreated());
    }

    @Test
    void contactRejectsBadEmail() throws Exception {
        mvc.perform(post("/api/contact").contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"Ada\",\"email\":\"nope\",\"message\":\"Hello there\"}"))
            .andExpect(status().isBadRequest());
    }

    @Test
    void visitCounterIncrements() throws Exception {
        mvc.perform(post("/api/stats/visit")).andExpect(status().isOk()).andExpect(jsonPath("$.visits").isNumber());
        mvc.perform(get("/api/stats")).andExpect(status().isOk());
    }
}
