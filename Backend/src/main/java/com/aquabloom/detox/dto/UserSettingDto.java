package com.aquabloom.detox.dto;

import com.aquabloom.detox.entity.ColorMode;

public class UserSettingDto {
    private Integer id;
    private Integer userId;
    private Integer themeId;
    private ThemeDto theme;
    private ColorMode colorMode;
    private String language;
    private Boolean notificationsEnabled;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public Integer getUserId() { return userId; }
    public void setUserId(Integer userId) { this.userId = userId; }

    public Integer getThemeId() { return themeId; }
    public void setThemeId(Integer themeId) { this.themeId = themeId; }

    public ThemeDto getTheme() { return theme; }
    public void setTheme(ThemeDto theme) { this.theme = theme; }

    public ColorMode getColorMode() { return colorMode; }
    public void setColorMode(ColorMode colorMode) { this.colorMode = colorMode; }

    public String getLanguage() { return language; }
    public void setLanguage(String language) { this.language = language; }

    public Boolean getNotificationsEnabled() { return notificationsEnabled; }
    public void setNotificationsEnabled(Boolean notificationsEnabled) { this.notificationsEnabled = notificationsEnabled; }
}
