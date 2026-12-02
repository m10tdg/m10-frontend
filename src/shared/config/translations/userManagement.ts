import type { ManagedUserRole } from "@/features/auth/api";

export type UserStatusKey = "active" | "pending" | "inactive";

export interface UserManagementCopy {
  title: string;
  subtitle: string;
  stats: {
    total: string;
    pendingInvites: string;
    active: string;
    activeRate: string;
    inactive: string;
    inactiveHint: string;
    admins: string;
    adminsHint: string;
  };
  roles: Record<ManagedUserRole, { label: string; description: string }>;
  statuses: Record<UserStatusKey, string>;
  filters: { search: string; allRoles: string; allStatuses: string };
  actions: {
    invite: string;
    export: string;
    refresh: string;
    edit: string;
    resendInvite: string;
    sendReset: string;
    activate: string;
    deactivate: string;
    remove: string;
    retry: string;
  };
  table: { user: string; role: string; status: string; joined: string; lastLogin: string; actions: string; you: string; never: string; count: string };
  empty: string;
  loadError: string;
  adminOnly: string;
  form: {
    inviteTitle: string;
    editTitle: string;
    name: string;
    namePlaceholder: string;
    email: string;
    emailPlaceholder: string;
    role: string;
    status: string;
    emailLocked: string;
    inviteHint: string;
    cancel: string;
    sendInvite: string;
    save: string;
    invalidEmail: string;
    nameRequired: string;
    ownRole: string;
  };
  remove: { title: string; confirm: string; warning: string; button: string };
  notices: {
    invited: string;
    updated: string;
    removed: string;
    inviteSent: string;
    resetSent: string;
    activated: string;
    deactivated: string;
  };
  errors: { duplicate: string; emailFailed: string; lastAdmin: string; seatLimit: string; generic: string };
}

export const userManagementTranslations: Record<"en" | "tr" | "de", UserManagementCopy> = {
  en: {
    title: "User Management",
    subtitle: "Invite people to your workspace, assign roles and control access",
    stats: {
      total: "Total users",
      pendingInvites: "{n} invitations pending",
      active: "Active",
      activeRate: "{n}% of users",
      inactive: "Deactivated",
      inactiveHint: "Cannot sign in",
      admins: "Admins",
      adminsHint: "Can manage users",
    },
    roles: {
      admin: { label: "Admin", description: "Full access, including managing users" },
      test_engineer: { label: "Test Engineer", description: "Creates and runs tests" },
      developer: { label: "Developer", description: "Creates and runs tests" },
      standard_user: { label: "Standard User", description: "Views results, cannot start tests" },
    },
    statuses: { active: "Active", pending: "Invitation pending", inactive: "Deactivated" },
    filters: { search: "Search by name or email...", allRoles: "All roles", allStatuses: "All statuses" },
    actions: {
      invite: "Invite user",
      export: "Export",
      refresh: "Refresh",
      edit: "Edit",
      resendInvite: "Resend invitation",
      sendReset: "Send password reset link",
      activate: "Activate",
      deactivate: "Deactivate",
      remove: "Remove",
      retry: "Try again",
    },
    table: {
      user: "User",
      role: "Role",
      status: "Status",
      joined: "Added",
      lastLogin: "Last sign-in",
      actions: "Actions",
      you: "You",
      never: "Never",
      count: "{n} users",
    },
    empty: "No users match these filters.",
    loadError: "Users could not be loaded.",
    adminOnly: "Only workspace admins can manage users.",
    form: {
      inviteTitle: "Invite a user",
      editTitle: "Edit user",
      name: "Full name",
      namePlaceholder: "e.g. Jane Doe",
      email: "Email",
      emailPlaceholder: "jane@company.com",
      role: "Role",
      status: "Status",
      emailLocked: "The email address cannot be changed.",
      inviteHint: "We'll email them a link to set their password. The link is valid for 72 hours and works once.",
      cancel: "Cancel",
      sendInvite: "Send invitation",
      save: "Save changes",
      invalidEmail: "Enter a valid email address.",
      nameRequired: "Enter a name.",
      ownRole: "You cannot change your own role or status.",
    },
    remove: {
      title: "Remove user",
      confirm: "Remove {name} from this workspace?",
      warning: "They will no longer be able to sign in. Tests they ran stay in your history. This cannot be undone.",
      button: "Remove user",
    },
    notices: {
      invited: "Invitation sent to {email}.",
      updated: "{name} was updated.",
      removed: "{name} was removed.",
      inviteSent: "A new invitation was sent to {email}.",
      resetSent: "A password reset link was sent to {email}.",
      activated: "{name} can sign in again.",
      deactivated: "{name} can no longer sign in.",
    },
    errors: {
      duplicate: "A user with this email already exists.",
      emailFailed: "The email could not be sent, so nothing was changed. Check the mail settings and try again.",
      lastAdmin: "The workspace needs at least one active admin.",
      seatLimit: "All seats of your license are in use. Request more seats or deactivate a user first.",
      generic: "The request failed. Please try again.",
    },
  },
  tr: {
    title: "Kullanıcı Yönetimi",
    subtitle: "Çalışma alanınıza kişi davet edin, rol atayın ve erişimi yönetin",
    stats: {
      total: "Toplam kullanıcı",
      pendingInvites: "{n} davet bekliyor",
      active: "Aktif",
      activeRate: "Kullanıcıların %{n}'i",
      inactive: "Devre dışı",
      inactiveHint: "Giriş yapamaz",
      admins: "Yöneticiler",
      adminsHint: "Kullanıcıları yönetebilir",
    },
    roles: {
      admin: { label: "Yönetici", description: "Kullanıcı yönetimi dahil tam erişim" },
      test_engineer: { label: "Test Mühendisi", description: "Test oluşturur ve çalıştırır" },
      developer: { label: "Geliştirici", description: "Test oluşturur ve çalıştırır" },
      standard_user: { label: "Standart Kullanıcı", description: "Sonuçları görür, test başlatamaz" },
    },
    statuses: { active: "Aktif", pending: "Davet bekliyor", inactive: "Devre dışı" },
    filters: { search: "Ad veya e-postaya göre ara...", allRoles: "Tüm roller", allStatuses: "Tüm durumlar" },
    actions: {
      invite: "Kullanıcı davet et",
      export: "Dışa aktar",
      refresh: "Yenile",
      edit: "Düzenle",
      resendInvite: "Daveti yeniden gönder",
      sendReset: "Şifre sıfırlama bağlantısı gönder",
      activate: "Etkinleştir",
      deactivate: "Devre dışı bırak",
      remove: "Kaldır",
      retry: "Tekrar dene",
    },
    table: {
      user: "Kullanıcı",
      role: "Rol",
      status: "Durum",
      joined: "Eklenme",
      lastLogin: "Son giriş",
      actions: "İşlemler",
      you: "Siz",
      never: "Hiç",
      count: "{n} kullanıcı",
    },
    empty: "Bu filtrelere uyan kullanıcı yok.",
    loadError: "Kullanıcılar yüklenemedi.",
    adminOnly: "Kullanıcıları yalnızca çalışma alanı yöneticileri yönetebilir.",
    form: {
      inviteTitle: "Kullanıcı davet et",
      editTitle: "Kullanıcıyı düzenle",
      name: "Ad soyad",
      namePlaceholder: "örn. Ayşe Yılmaz",
      email: "E-posta",
      emailPlaceholder: "ayse@sirket.com",
      role: "Rol",
      status: "Durum",
      emailLocked: "E-posta adresi değiştirilemez.",
      inviteHint: "Şifresini belirlemesi için bir bağlantı e-postayla gönderilir. Bağlantı 72 saat geçerlidir ve bir kez kullanılabilir.",
      cancel: "İptal",
      sendInvite: "Davet gönder",
      save: "Değişiklikleri kaydet",
      invalidEmail: "Geçerli bir e-posta adresi girin.",
      nameRequired: "Bir ad girin.",
      ownRole: "Kendi rolünüzü veya durumunuzu değiştiremezsiniz.",
    },
    remove: {
      title: "Kullanıcıyı kaldır",
      confirm: "{name} bu çalışma alanından kaldırılsın mı?",
      warning: "Artık giriş yapamayacak. Çalıştırdığı testler geçmişte kalır. Bu işlem geri alınamaz.",
      button: "Kullanıcıyı kaldır",
    },
    notices: {
      invited: "Davet {email} adresine gönderildi.",
      updated: "{name} güncellendi.",
      removed: "{name} kaldırıldı.",
      inviteSent: "{email} adresine yeni bir davet gönderildi.",
      resetSent: "{email} adresine şifre sıfırlama bağlantısı gönderildi.",
      activated: "{name} yeniden giriş yapabilir.",
      deactivated: "{name} artık giriş yapamaz.",
    },
    errors: {
      duplicate: "Bu e-postaya sahip bir kullanıcı zaten var.",
      emailFailed: "E-posta gönderilemediği için hiçbir şey değiştirilmedi. E-posta ayarlarını kontrol edip tekrar deneyin.",
      lastAdmin: "Çalışma alanında en az bir aktif yönetici olmalıdır.",
      seatLimit: "Lisansınızın tüm koltukları kullanımda. Daha fazla koltuk talep edin veya önce bir kullanıcıyı devre dışı bırakın.",
      generic: "İstek başarısız oldu. Lütfen tekrar deneyin.",
    },
  },
  de: {
    title: "Benutzerverwaltung",
    subtitle: "Personen in Ihren Workspace einladen, Rollen zuweisen und Zugriff steuern",
    stats: {
      total: "Benutzer gesamt",
      pendingInvites: "{n} Einladungen offen",
      active: "Aktiv",
      activeRate: "{n} % der Benutzer",
      inactive: "Deaktiviert",
      inactiveHint: "Können sich nicht anmelden",
      admins: "Admins",
      adminsHint: "Können Benutzer verwalten",
    },
    roles: {
      admin: { label: "Admin", description: "Vollzugriff, inklusive Benutzerverwaltung" },
      test_engineer: { label: "Testingenieur", description: "Erstellt und startet Tests" },
      developer: { label: "Entwickler", description: "Erstellt und startet Tests" },
      standard_user: { label: "Standardbenutzer", description: "Sieht Ergebnisse, kann keine Tests starten" },
    },
    statuses: { active: "Aktiv", pending: "Einladung offen", inactive: "Deaktiviert" },
    filters: { search: "Nach Name oder E-Mail suchen...", allRoles: "Alle Rollen", allStatuses: "Alle Status" },
    actions: {
      invite: "Benutzer einladen",
      export: "Exportieren",
      refresh: "Aktualisieren",
      edit: "Bearbeiten",
      resendInvite: "Einladung erneut senden",
      sendReset: "Link zum Zurücksetzen senden",
      activate: "Aktivieren",
      deactivate: "Deaktivieren",
      remove: "Entfernen",
      retry: "Erneut versuchen",
    },
    table: {
      user: "Benutzer",
      role: "Rolle",
      status: "Status",
      joined: "Hinzugefügt",
      lastLogin: "Letzte Anmeldung",
      actions: "Aktionen",
      you: "Sie",
      never: "Nie",
      count: "{n} Benutzer",
    },
    empty: "Keine Benutzer entsprechen diesen Filtern.",
    loadError: "Benutzer konnten nicht geladen werden.",
    adminOnly: "Nur Workspace-Admins können Benutzer verwalten.",
    form: {
      inviteTitle: "Benutzer einladen",
      editTitle: "Benutzer bearbeiten",
      name: "Vollständiger Name",
      namePlaceholder: "z. B. Max Mustermann",
      email: "E-Mail",
      emailPlaceholder: "max@firma.de",
      role: "Rolle",
      status: "Status",
      emailLocked: "Die E-Mail-Adresse kann nicht geändert werden.",
      inviteHint: "Wir senden einen Link per E-Mail, mit dem das Passwort festgelegt wird. Der Link ist 72 Stunden gültig und nur einmal nutzbar.",
      cancel: "Abbrechen",
      sendInvite: "Einladung senden",
      save: "Änderungen speichern",
      invalidEmail: "Geben Sie eine gültige E-Mail-Adresse ein.",
      nameRequired: "Geben Sie einen Namen ein.",
      ownRole: "Sie können Ihre eigene Rolle oder Ihren Status nicht ändern.",
    },
    remove: {
      title: "Benutzer entfernen",
      confirm: "{name} aus diesem Workspace entfernen?",
      warning: "Die Person kann sich nicht mehr anmelden. Ausgeführte Tests bleiben im Verlauf. Dies kann nicht rückgängig gemacht werden.",
      button: "Benutzer entfernen",
    },
    notices: {
      invited: "Einladung an {email} gesendet.",
      updated: "{name} wurde aktualisiert.",
      removed: "{name} wurde entfernt.",
      inviteSent: "Eine neue Einladung wurde an {email} gesendet.",
      resetSent: "Ein Link zum Zurücksetzen wurde an {email} gesendet.",
      activated: "{name} kann sich wieder anmelden.",
      deactivated: "{name} kann sich nicht mehr anmelden.",
    },
    errors: {
      duplicate: "Ein Benutzer mit dieser E-Mail existiert bereits.",
      emailFailed: "Die E-Mail konnte nicht gesendet werden, daher wurde nichts geändert. Prüfen Sie die Mail-Einstellungen und versuchen Sie es erneut.",
      lastAdmin: "Der Workspace braucht mindestens einen aktiven Admin.",
      seatLimit: "Alle Plätze Ihrer Lizenz sind belegt. Fragen Sie weitere Plätze an oder deaktivieren Sie zuerst einen Benutzer.",
      generic: "Die Anfrage ist fehlgeschlagen. Bitte erneut versuchen.",
    },
  },
};
