package com.aquabloom.detox.dto;

import com.aquabloom.detox.entity.ColorMode;
import jakarta.validation.constraints.Pattern;

public class UpdateUserSettingRequest {
    private Integer themeId;
    private ColorMode colorMode;

    @Pattern(regexp = "^(en|my)$", message = "Language must be 'en' or 'my'")
    private String language;

    private Boolean notificationsEnabled;

    public Integer getThemeId() { return themeId; }
    public void setThemeId(Integer themeId) { this.themeId = themeId; }

    public ColorMode getColorMode() { return colorMode; }
    public void setColorMode(ColorMode colorMode) { this.colorMode = colorMode; }

    public String getLanguage() { return language; }
    public void setLanguage(String language) { this.language = language; }

    public Boolean getNotificationsEnabled() { return notificationsEnabled; }
    public void setNotificationsEnabled(Boolean notificationsEnabled) { this.notificationsEnabled = notificationsEnabled; }
}
