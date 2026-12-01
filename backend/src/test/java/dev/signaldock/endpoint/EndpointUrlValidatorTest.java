package dev.signaldock.endpoint;

import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import dev.signaldock.exception.InvalidRequestException;
import org.junit.jupiter.api.Test;

class EndpointUrlValidatorTest {
    private final EndpointUrlValidator validator = new EndpointUrlValidator();

    @Test
    void rejectsNonHttpSchemes() {
        assertThatThrownBy(() -> validator.validate("ftp://example.com"))
                .isInstanceOf(InvalidRequestException.class);
    }

    @Test
    void rejectsUrlsWithCredentials() {
        assertThatThrownBy(() -> validator.validate("https://user:pass@example.com"))
                .isInstanceOf(InvalidRequestException.class);
    }

    @Test
    void blocksPrivateAndLoopbackHostsWhenEnabled() {
        EndpointUrlValidator publicOnly = new EndpointUrlValidator(true);
        for (String url : new String[] {
                "http://localhost:8080/x", "http://127.0.0.1/x", "http://10.0.0.5/x", "http://192.168.1.10/x",
                "http://169.254.169.254/latest/meta-data", "http://100.64.0.1/x", "http://[::1]/x", "http://[fd00::1]/x"}) {
            assertThatThrownBy(() -> publicOnly.validate(url))
                    .as(url)
                    .isInstanceOf(InvalidRequestException.class);
        }
        assertThatCode(() -> publicOnly.validate("https://93.184.215.14/callback")).doesNotThrowAnyException();
    }

    @Test
    void acceptsHttpAndHttpsUrls() {
        assertThatCode(() -> validator.validate("https://example.com/callback")).doesNotThrowAnyException();
        assertThatCode(() -> validator.validate("http://localhost:8080/x")).doesNotThrowAnyException();
    }
}
