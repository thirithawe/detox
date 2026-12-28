package com.aquabloom.detox.dto;

public class ThemeDto {
    private Integer id;
    private String code;
    private String name;
    private String primaryColor;
    private String secondaryColor;
    private String accentColor;
    private String bgLight;
    private String textLight;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getPrimaryColor() { return primaryColor; }
    public void setPrimaryColor(String primaryColor) { this.primaryColor = primaryColor; }

    public String getSecondaryColor() { return secondaryColor; }
    public void setSecondaryColor(String secondaryColor) { this.secondaryColor = secondaryColor; }

    public String getAccentColor() { return accentColor; }
    public void setAccentColor(String accentColor) { this.accentColor = accentColor; }

    public String getBgLight() { return bgLight; }
    public void setBgLight(String bgLight) { this.bgLight = bgLight; }

    public String getTextLight() { return textLight; }
    public void setTextLight(String textLight) { this.textLight = textLight; }
}
