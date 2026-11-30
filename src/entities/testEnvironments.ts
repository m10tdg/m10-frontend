// src/entities/testEnvironments.ts
// Static options for the Test Environments forms. Live data comes from the BrowseEmAll service.

export const browsers = [
  { value: "chrome",  label: "Chrome" },
  { value: "firefox", label: "Firefox" },
  { value: "safari",  label: "Safari" },
  { value: "edge",    label: "Edge" },
];

export const resolutions = [
  { value: "1920x1080", label: "1920×1080 (FHD)" },
  { value: "1440x900",  label: "1440×900 (WXGA+)" },
  { value: "1366x768",  label: "1366×768 (HD laptop)" },
  { value: "1280x800",  label: "1280×800" },
  { value: "768x1024",  label: "768×1024 (iPad)" },
  { value: "390x844",   label: "390×844 (iPhone 14)" },
];
