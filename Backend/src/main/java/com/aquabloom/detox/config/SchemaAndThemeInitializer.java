package com.aquabloom.detox.config;

import com.aquabloom.detox.entity.ColorMode;
import com.aquabloom.detox.entity.Theme;
import com.aquabloom.detox.entity.User;
import com.aquabloom.detox.entity.UserSetting;
import com.aquabloom.detox.repository.ThemeRepository;
import com.aquabloom.detox.repository.UserRepository;
import com.aquabloom.detox.repository.UserSettingRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Component
@Order(1)
public class SchemaAndThemeInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(SchemaAndThemeInitializer.class);

    private final JdbcTemplate jdbcTemplate;
    private final ThemeRepository themeRepository;
    private final UserRepository userRepository;
    private final UserSettingRepository userSettingRepository;

    public SchemaAndThemeInitializer(
            JdbcTemplate jdbcTemplate,
            ThemeRepository themeRepository,
            UserRepository userRepository,
            UserSettingRepository userSettingRepository) {
        this.jdbcTemplate = jdbcTemplate;
        this.themeRepository = themeRepository;
        this.userRepository = userRepository;
        this.userSettingRepository = userSettingRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        ensureNormalizedTables();
        Theme defaultTheme = seedTenThemes();
        ensureExistingUserSettings(defaultTheme);
    }

    private void ensureNormalizedTables() {
        jdbcTemplate.execute("""
            CREATE TABLE IF NOT EXISTS themes (
                id INT AUTO_INCREMENT PRIMARY KEY,
                code VARCHAR(50) NOT NULL,
                name VARCHAR(80) NOT NULL,
                primary_color VARCHAR(20) NOT NULL,
                secondary_color VARCHAR(20) NOT NULL,
                accent_color VARCHAR(20) NOT NULL,
                bg_light VARCHAR(20) NOT NULL,
                text_light VARCHAR(20) NOT NULL,
                is_active BOOLEAN NOT NULL DEFAULT TRUE,
                CONSTRAINT uk_themes_code UNIQUE (code)
            ) ENGINE=InnoDB
        """);

        String userIdColumnType = jdbcTemplate.query(
                "SELECT COLUMN_TYPE FROM information_schema.COLUMNS " +
                "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME = 'id'",
                rs -> rs.next() ? rs.getString(1) : "INT"
        );
        if (userIdColumnType == null || userIdColumnType.isBlank()) {
            userIdColumnType = "INT";
        }

        String createUserSettingsSql = """
            CREATE TABLE IF NOT EXISTS user_settings (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id %s NOT NULL,
                theme_id INT NOT NULL,
                color_mode VARCHAR(20) NOT NULL DEFAULT 'LIGHT',
                language VARCHAR(10) NOT NULL DEFAULT 'en',
                notifications_enabled BOOLEAN NOT NULL DEFAULT TRUE,
                updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                CONSTRAINT uk_user_settings_user UNIQUE (user_id),
                CONSTRAINT fk_user_settings_user FOREIGN KEY (user_id) REFERENCES users(id)
                    ON UPDATE CASCADE ON DELETE CASCADE,
                CONSTRAINT fk_user_settings_theme FOREIGN KEY (theme_id) REFERENCES themes(id)
                    ON UPDATE CASCADE ON DELETE RESTRICT
            ) ENGINE=InnoDB
        """.formatted(userIdColumnType);

        jdbcTemplate.execute(createUserSettingsSql);
    }

    private Theme seedTenThemes() {
        List<Theme> presets = List.of(
                createTheme("aquabloom-forest", "AquaBloom Forest", "#1B5E3B", "#78B96D", "#E9D85A", "#F8F7EF", "#183B2B"),
                createTheme("mint-breeze", "Mint Breeze", "#0F766E", "#5EEAD4", "#FDE047", "#F0FDFA", "#134E4A"),
                createTheme("lemon-zest", "Lemon Zest", "#854D0E", "#A3E635", "#FACC15", "#FEFCE8", "#422006"),
                createTheme("berry-glow", "Berry Antioxidant", "#7E22CE", "#C084FC", "#F472B6", "#FAF5FF", "#3B0764"),
                createTheme("matcha-zen", "Matcha Zen", "#3F6212", "#84CC16", "#FDE047", "#F7FEE7", "#1A2E05"),
                createTheme("ocean-hydration", "Ocean Hydration", "#0369A1", "#38BDF8", "#FBBF24", "#F0F9FF", "#0C4A6E"),
                createTheme("sunset-citrus", "Sunset Citrus", "#C2410C", "#FB923C", "#FACC15", "#FFF7ED", "#431407"),
                createTheme("rose-botanical", "Rose Botanical", "#BE123C", "#FB7185", "#FDE047", "#FFF1F2", "#4C0519"),
                createTheme("emerald-spa", "Emerald Spa", "#047857", "#34D399", "#FDE68A", "#ECFDF5", "#064E3B"),
                createTheme("royal-lavender", "Royal Lavender", "#4338CA", "#818CF8", "#FCD34D", "#EEF2FF", "#1E1B4B")
        );

        for (Theme preset : presets) {
            if (themeRepository.findByCode(preset.getCode()).isEmpty()) {
                themeRepository.save(preset);
                log.info("Seeded theme: {}", preset.getName());
            }
        }

        return themeRepository.findByCode("aquabloom-forest")
                .orElseGet(() -> themeRepository.findByIsActiveTrueOrderByIdAsc().get(0));
    }

    private void ensureExistingUserSettings(Theme defaultTheme) {
        for (User user : userRepository.findAll()) {
            if (userSettingRepository.findByUserId(user.getId()).isEmpty()) {
                UserSetting setting = new UserSetting();
                setting.setUser(user);
                setting.setTheme(defaultTheme);
                setting.setColorMode(ColorMode.LIGHT);
                setting.setLanguage("en");
                setting.setNotificationsEnabled(true);
                userSettingRepository.save(setting);
            }
        }
    }

    private Theme createTheme(String code, String name, String primary, String secondary, String accent, String bgLight, String textLight) {
        Theme t = new Theme();
        t.setCode(code);
        t.setName(name);
        t.setPrimaryColor(primary);
        t.setSecondaryColor(secondary);
        t.setAccentColor(accent);
        t.setBgLight(bgLight);
        t.setTextLight(textLight);
        t.setIsActive(true);
        return t;
    }
}
