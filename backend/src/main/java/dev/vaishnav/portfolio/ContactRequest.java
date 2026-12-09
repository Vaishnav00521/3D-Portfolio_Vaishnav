package dev.vaishnav.portfolio;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ContactRequest(
        // no control characters (CR/LF): the name goes into the notification email subject
        @NotBlank @Size(max = 100) @Pattern(regexp = "^[^\\p{Cntrl}]*$") String name,
        @NotBlank @Email @Size(max = 200) String email,
        @NotBlank @Size(min = 5, max = 3000) String message) {}
