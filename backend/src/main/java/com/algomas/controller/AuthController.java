package com.algomas.controller;

import com.algomas.model.AppUser;
import com.algomas.model.UserSharing;
import com.algomas.repository.AppUserRepository;
import com.algomas.repository.UserSharingRepository;
import com.algomas.security.JwtAuthFilter;
import com.algomas.security.JwtService;
import jakarta.servlet.http.HttpServletResponse;
import java.security.SecureRandom;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Pattern;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$");
    private static final SecureRandom RNG = new SecureRandom();

    private final AppUserRepository userRepo;
    private final UserSharingRepository sharingRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final boolean cookieSecure;

    public AuthController(
            AppUserRepository userRepo,
            UserSharingRepository sharingRepo,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            @Value("${app.jwt.cookie-secure:false}") boolean cookieSecure
    ) {
        this.userRepo = userRepo;
        this.sharingRepo = sharingRepo;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.cookieSecure = cookieSecure;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> body, HttpServletResponse response) {
        String name = trim(body.get("name"));
        String email = trim(body.get("email")).toLowerCase(Locale.ROOT);
        String password = body.getOrDefault("password", "");
        String confirmPassword = body.getOrDefault("confirmPassword", "");

        if (name.length() < 2 || name.length() > 80) {
            return ResponseEntity.badRequest().body(Map.of("error", "Name must be between 2 and 80 characters."));
        }
        if (!EMAIL_PATTERN.matcher(email).matches() || email.length() > 160) {
            return ResponseEntity.badRequest().body(Map.of("error", "Please enter a valid email address."));
        }
        if (password.length() < 6) {
            return ResponseEntity.badRequest().body(Map.of("error", "Password must be at least 6 characters long."));
        }
        if (!password.equals(confirmPassword)) {
            return ResponseEntity.badRequest().body(Map.of("error", "Passwords do not match."));
        }
        if (userRepo.existsByEmailIgnoreCase(email)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("error", "An account with this email already exists. Please log in."));
        }

        AppUser user = new AppUser();
        user.setName(name);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(password));
        AppUser saved = userRepo.save(user);

        UserSharing sharing = new UserSharing();
        sharing.setUserId(saved.getId());
        sharing.setUniquePublicSlug(generateUniqueSlug(name));
        UserSharing savedSharing = sharingRepo.save(sharing);

        String token = jwtService.generateToken(saved.getId(), saved.getEmail());
        setSessionCookie(response, token, jwtService.getExpirationMs() / 1000);

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "token", token,
                "user", Map.of(
                        "id", saved.getId(),
                        "name", saved.getName(),
                        "email", saved.getEmail(),
                        "shareSlug", savedSharing.getUniquePublicSlug()
                )
        ));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body, HttpServletResponse response) {
        String email = trim(body.get("email")).toLowerCase(Locale.ROOT);
        String password = body.getOrDefault("password", "");

        AppUser user = userRepo.findByEmailIgnoreCase(email).orElse(null);
        if (user == null || !passwordEncoder.matches(password, user.getPasswordHash())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Invalid email or password."));
        }

        UserSharing sharing = sharingRepo.findByUserId(user.getId()).orElseGet(() -> {
            UserSharing s = new UserSharing();
            s.setUserId(user.getId());
            s.setUniquePublicSlug(generateUniqueSlug(user.getName()));
            return sharingRepo.save(s);
        });

        String token = jwtService.generateToken(user.getId(), user.getEmail());
        setSessionCookie(response, token, jwtService.getExpirationMs() / 1000);

        return ResponseEntity.ok(Map.of(
                "token", token,
                "user", Map.of(
                        "id", user.getId(),
                        "name", user.getName(),
                        "email", user.getEmail(),
                        "shareSlug", sharing.getUniquePublicSlug()
                )
        ));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpServletResponse response) {
        setSessionCookie(response, "", 0);
        return ResponseEntity.ok(Map.of("status", "logged_out"));
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(Authentication auth) {
        if (auth == null || !(auth.getPrincipal() instanceof Long userId)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Not authenticated"));
        }
        AppUser user = userRepo.findById(userId).orElse(null);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Account not found"));
        }
        String slug = sharingRepo.findByUserId(userId)
                .map(UserSharing::getUniquePublicSlug)
                .orElse("");
        return ResponseEntity.ok(Map.of(
                "id", user.getId(),
                "name", user.getName(),
                "email", user.getEmail(),
                "shareSlug", slug
        ));
    }

    private void setSessionCookie(HttpServletResponse response, String value, long maxAgeSec) {
        ResponseCookie cookie = ResponseCookie.from(JwtAuthFilter.SESSION_COOKIE, value)
                .httpOnly(true)
                .secure(cookieSecure)
                .path("/")
                .sameSite("Lax")
                .maxAge(maxAgeSec)
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }

    private String generateUniqueSlug(String name) {
        String base = name.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-|-$)", "");
        if (base.isBlank()) base = "wonderland";
        if (base.length() > 28) base = base.substring(0, 28);
        String candidate;
        do {
            String suffix = Integer.toHexString(RNG.nextInt(0x100000, 0xFFFFFF));
            candidate = base + "-" + suffix;
        } while (sharingRepo.existsByUniquePublicSlug(candidate));
        return candidate;
    }

    private String trim(String s) {
        return s == null ? "" : s.trim();
    }
}
