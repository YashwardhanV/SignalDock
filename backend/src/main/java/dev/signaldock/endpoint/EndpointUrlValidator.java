package dev.signaldock.endpoint;

import dev.signaldock.exception.InvalidRequestException;
import java.net.Inet6Address;
import java.net.InetAddress;
import java.net.URI;
import java.net.UnknownHostException;
import java.util.Locale;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class EndpointUrlValidator {
    /**
     * On a public deployment anyone can register an endpoint, so SignalDock must not be usable to
     * reach the host's own network (loopback, private ranges, cloud metadata). Local Docker runs
     * leave this off because their demo receivers live on private container addresses.
     */
    private final boolean blockPrivateNetworks;

    public EndpointUrlValidator() {
        this(false);
    }

    @Autowired
    public EndpointUrlValidator(@Value("${app.delivery.block-private-networks:false}") boolean blockPrivateNetworks) {
        this.blockPrivateNetworks = blockPrivateNetworks;
    }

    public void validate(String rawUrl) {
        URI uri = parse(rawUrl);
        String scheme = uri.getScheme() == null ? "" : uri.getScheme().toLowerCase(Locale.ROOT);
        if (!"http".equals(scheme) && !"https".equals(scheme)) {
            throw new InvalidRequestException("Endpoint URL must use http or https.");
        }
        if (uri.getHost() == null || uri.getHost().isBlank()) {
            throw new InvalidRequestException("Endpoint URL must include a host.");
        }
        if (uri.getUserInfo() != null) {
            throw new InvalidRequestException("Endpoint URL must not contain credentials.");
        }
        if (blockPrivateNetworks) {
            rejectPrivateHost(uri.getHost());
        }
    }

    private void rejectPrivateHost(String host) {
        InetAddress[] addresses;
        try {
            addresses = InetAddress.getAllByName(host);
        } catch (UnknownHostException exception) {
            throw new InvalidRequestException("Endpoint host could not be resolved.");
        }
        for (InetAddress address : addresses) {
            if (isPrivate(address)) {
                throw new InvalidRequestException("Endpoint URL must point to a public internet address.");
            }
        }
    }

    static boolean isPrivate(InetAddress address) {
        if (address.isLoopbackAddress() || address.isAnyLocalAddress() || address.isLinkLocalAddress()
                || address.isSiteLocalAddress() || address.isMulticastAddress()) {
            return true;
        }
        byte[] bytes = address.getAddress();
        if (address instanceof Inet6Address) {
            return (bytes[0] & 0xFE) == 0xFC; // fc00::/7 unique local
        }
        // 100.64.0.0/10 carrier-grade NAT, often used for internal cloud networking
        return (bytes[0] & 0xFF) == 100 && (bytes[1] & 0xC0) == 64;
    }

    private URI parse(String value) {
        try {
            return URI.create(value);
        } catch (IllegalArgumentException exception) {
            throw new InvalidRequestException("Endpoint URL is invalid.");
        }
    }
}
