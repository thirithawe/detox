package com.aquabloom.detox.service.impl;

import com.aquabloom.detox.dto.ThemeDto;
import com.aquabloom.detox.dto.UpdateUserSettingRequest;
import com.aquabloom.detox.dto.UserDto;
import com.aquabloom.detox.dto.UserSettingDto;
import com.aquabloom.detox.entity.ColorMode;
import com.aquabloom.detox.entity.Theme;
import com.aquabloom.detox.entity.User;
import com.aquabloom.detox.entity.UserSetting;
import com.aquabloom.detox.exception.BadRequestException;
import com.aquabloom.detox.exception.ResourceNotFoundException;
import com.aquabloom.detox.repository.ThemeRepository;
import com.aquabloom.detox.repository.UserRepository;
import com.aquabloom.detox.repository.UserSettingRepository;
import com.aquabloom.detox.service.SettingService;
import com.aquabloom.detox.util.DtoMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
public class SettingServiceImpl implements SettingService {

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("png", "jpg", "jpeg", "webp", "gif");

    private final ThemeRepository themeRepository;
    private final UserSettingRepository userSettingRepository;
    private final UserRepository userRepository;
    private final Path baseUploadDir;

    public SettingServiceImpl(
            ThemeRepository themeRepository,
            UserSettingRepository userSettingRepository,
            UserRepository userRepository,
            @Value("${app.upload.dir:uploads}") String uploadDir) {
        this.themeRepository = themeRepository;
        this.userSettingRepository = userSettingRepository;
        this.userRepository = userRepository;
        this.baseUploadDir = Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    @Override
    public List<ThemeDto> getActiveThemes() {
        return themeRepository.findByIsActiveTrueOrderByIdAsc()
                .stream()
                .map(DtoMapper::toThemeDto)
                .toList();
    }

    @Override
    @Transactional
    public UserSettingDto getUserSettings(Integer userId) {
        UserSetting setting = getOrCreateUserSetting(userId);
        return DtoMapper.toUserSettingDto(setting);
    }

    @Override
    @Transactional
    public UserSettingDto updateUserSettings(Integer userId, UpdateUserSettingRequest request) {
        UserSetting setting = getOrCreateUserSetting(userId);

        if (request.getThemeId() != null) {
            Theme theme = themeRepository.findById(request.getThemeId())
                    .orElseThrow(() -> new ResourceNotFoundException("Theme not found."));
            setting.setTheme(theme);
        }
        if (request.getColorMode() != null) {
            setting.setColorMode(request.getColorMode());
        }
        if (StringUtils.hasText(request.getLanguage())) {
            setting.setLanguage(request.getLanguage());
        }
        if (request.getNotificationsEnabled() != null) {
            setting.setNotificationsEnabled(request.getNotificationsEnabled());
        }

        return DtoMapper.toUserSettingDto(userSettingRepository.save(setting));
    }

    @Override
    public String storeProfileImage(MultipartFile file) {
        return storeImage(file, "profiles");
    }

    @Override
    public String storeProductImage(MultipartFile file) {
        return storeImage(file, "products");
    }

    private String storeImage(MultipartFile file, String subFolder) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Please select an image file.");
        }
        String original = file.getOriginalFilename();
        String ext = StringUtils.getFilenameExtension(original);
        String safeExt = ext != null ? ext.toLowerCase() : "";

        if (!ALLOWED_EXTENSIONS.contains(safeExt)) {
            throw new BadRequestException("Only PNG, JPG, JPEG, WEBP, or GIF images are allowed.");
        }

        try {
            Path targetDir = baseUploadDir.resolve(subFolder);
            Files.createDirectories(targetDir);
            String filename = UUID.randomUUID() + "." + safeExt;
            Path target = targetDir.resolve(filename);
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
            return "/uploads/" + subFolder + "/" + filename;
        } catch (IOException ex) {
            throw new RuntimeException("Failed to store image: " + ex.getMessage(), ex);
        }
    }

    @Override
    @Transactional
    public UserDto updateMyProfileImage(Integer userId, MultipartFile file) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        String imageUrl = storeProfileImage(file);
        user.setProfileImage(imageUrl);
        return DtoMapper.toUserDto(userRepository.save(user));
    }

    private UserSetting getOrCreateUserSetting(Integer userId) {
        return userSettingRepository.findByUserId(userId).orElseGet(() -> {
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new ResourceNotFoundException("User not found."));
            Theme defaultTheme = themeRepository.findByCode("aquabloom-forest")
                    .orElseGet(() -> themeRepository.findByIsActiveTrueOrderByIdAsc().stream().findFirst()
                            .orElseThrow(() -> new ResourceNotFoundException("No active themes configured.")));
            UserSetting created = new UserSetting();
            created.setUser(user);
            created.setTheme(defaultTheme);
            created.setColorMode(ColorMode.LIGHT);
            created.setLanguage("en");
            created.setNotificationsEnabled(true);
            return userSettingRepository.save(created);
        });
    }
}
