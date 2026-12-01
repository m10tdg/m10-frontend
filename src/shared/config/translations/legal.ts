import type { Lang } from "@/shared/stores/types";

export interface LegalSection {
  title: string;
  paragraphs?: string[];
  items?: string[];
}

export interface LegalPageCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  sections: LegalSection[];
  contactTitle: string;
  contactDescription: string;
  contact: string;
  related: string;
}

export const legalTranslations = {
  en: {
    privacy: {
      eyebrow: "Privacy",
      title: "Privacy at M10",
      subtitle:
        "This page explains what information M10 handles, why we handle it, and the choices you have.",
      sections: [
        {
          title: "Information we collect",
          items: [
            "Account details: your name, email address, role, and the workspace (tenant) you belong to.",
            "Sign-in credentials: we store a one-way hash of your password, never the password itself.",
            "Workspace content: projects, uploaded documents, test runs, screenshots, and reports created in your workspace.",
            "Contact messages: the name, email address, subject, and message you send through our contact form.",
          ],
        },
        {
          title: "How we use it",
          items: [
            "To sign you in and keep your session secure.",
            "To run the tests you start and produce their results and reports.",
            "To send service emails, such as workspace invitations, password setup links, and replies to your messages.",
            "To answer questions you send us.",
          ],
          paragraphs: ["We do not sell your personal information or use it for advertising."],
        },
        {
          title: "Service providers",
          paragraphs: [
            "M10 relies on a small number of infrastructure providers to operate, including cloud storage for reports and screenshots, an email delivery service, and an AI provider used to process documents you upload for analysis. These providers handle data only to deliver the service.",
          ],
        },
        {
          title: "Data stored in your browser",
          paragraphs: [
            "M10 keeps your sign-in session and language preference in your browser's local storage so you stay signed in between visits. Signing out removes the session.",
          ],
        },
        {
          title: "Your choices",
          items: [
            "You can view and update your profile details from your account.",
            "Your workspace administrator manages the users and content in your workspace.",
            "To ask about, correct, or delete your information, contact us using the link below.",
          ],
        },
        {
          title: "Changes to this page",
          paragraphs: [
            "We may update this page as the platform changes. Significant changes will be reflected here.",
          ],
        },
      ],
      contactTitle: "Questions about your privacy?",
      contactDescription: "Send us a message and we'll get back to you.",
      contact: "Contact us",
      related: "Read about security",
    },
    security: {
      eyebrow: "Security",
      title: "How we protect your workspace",
      subtitle:
        "Security is built into how M10 handles accounts, workspaces, and test results.",
      sections: [
        {
          title: "Account security",
          items: [
            "Passwords are stored as salted bcrypt hashes and are never stored or emailed in plain text.",
            "New users and invited administrators set their own password through a time-limited link sent by email.",
            "Sign-in responses are designed not to reveal whether an email address has an account.",
          ],
        },
        {
          title: "Sessions and access",
          items: [
            "Signed-in sessions use expiring, signed tokens.",
            "Workspace sessions and platform owner sessions are issued separately, so one can never be used in place of the other.",
            "Roles control which features each user can access within a workspace.",
          ],
        },
        {
          title: "Workspace isolation",
          paragraphs: [
            "Every project, document, test run, and report belongs to a single workspace. Requests are checked against your workspace, so your data is not visible to other customers.",
          ],
        },
        {
          title: "Reports and files",
          paragraphs: [
            "Reports and screenshots are kept in private cloud storage. When you download one, M10 gives you a secure link that expires shortly afterwards instead of a permanent public address.",
          ],
        },
        {
          title: "Reporting a security issue",
          paragraphs: [
            "If you believe you've found a security vulnerability in M10, please contact us with the details and steps to reproduce it. Please don't share the issue publicly until we've had a chance to look into it.",
          ],
        },
      ],
      contactTitle: "Found a security issue?",
      contactDescription: "Tell us what you found and we'll investigate.",
      contact: "Report an issue",
      related: "Read our privacy information",
    },
  },
  tr: {
    privacy: {
      eyebrow: "Gizlilik",
      title: "M10'da gizlilik",
      subtitle:
        "Bu sayfa M10'un hangi bilgileri işlediğini, bunları neden işlediğini ve sahip olduğunuz seçenekleri açıklar.",
      sections: [
        {
          title: "Topladığımız bilgiler",
          items: [
            "Hesap bilgileri: adınız, e-posta adresiniz, rolünüz ve bağlı olduğunuz çalışma alanı (kiracı).",
            "Giriş bilgileri: şifrenizin kendisini değil, yalnızca tek yönlü bir özetini (hash) saklarız.",
            "Çalışma alanı içeriği: çalışma alanınızda oluşturulan projeler, yüklenen belgeler, test çalıştırmaları, ekran görüntüleri ve raporlar.",
            "İletişim mesajları: iletişim formu üzerinden gönderdiğiniz ad, e-posta adresi, konu ve mesaj.",
          ],
        },
        {
          title: "Bilgileri nasıl kullanırız",
          items: [
            "Oturum açmanızı sağlamak ve oturumunuzu güvende tutmak için.",
            "Başlattığınız testleri çalıştırmak, sonuçlarını ve raporlarını oluşturmak için.",
            "Çalışma alanı davetleri, şifre belirleme bağlantıları ve mesajlarınıza verilen yanıtlar gibi hizmet e-postalarını göndermek için.",
            "Bize ilettiğiniz soruları yanıtlamak için.",
          ],
          paragraphs: ["Kişisel bilgilerinizi satmayız ve reklam amacıyla kullanmayız."],
        },
        {
          title: "Hizmet sağlayıcılar",
          paragraphs: [
            "M10, çalışabilmek için sınırlı sayıda altyapı sağlayıcısından yararlanır: raporlar ve ekran görüntüleri için bulut depolama, e-posta gönderim hizmeti ve analiz için yüklediğiniz belgeleri işleyen bir yapay zekâ sağlayıcısı. Bu sağlayıcılar verileri yalnızca hizmeti sunmak için işler.",
          ],
        },
        {
          title: "Tarayıcınızda saklanan veriler",
          paragraphs: [
            "M10, ziyaretleriniz arasında oturumunuzun açık kalması için oturum bilginizi ve dil tercihinizi tarayıcınızın yerel depolama alanında saklar. Çıkış yaptığınızda oturum bilgisi silinir.",
          ],
        },
        {
          title: "Seçenekleriniz",
          items: [
            "Profil bilgilerinizi hesabınızdan görüntüleyebilir ve güncelleyebilirsiniz.",
            "Çalışma alanınızdaki kullanıcıları ve içeriği çalışma alanı yöneticiniz yönetir.",
            "Bilgilerinizle ilgili soru sormak, düzeltme veya silme talep etmek için aşağıdaki bağlantıdan bize ulaşın.",
          ],
        },
        {
          title: "Bu sayfadaki değişiklikler",
          paragraphs: [
            "Platform geliştikçe bu sayfayı güncelleyebiliriz. Önemli değişiklikler burada yer alır.",
          ],
        },
      ],
      contactTitle: "Gizliliğinizle ilgili sorularınız mı var?",
      contactDescription: "Bize mesaj gönderin, size geri dönelim.",
      contact: "Bize ulaşın",
      related: "Güvenlik hakkında bilgi edinin",
    },
    security: {
      eyebrow: "Güvenlik",
      title: "Çalışma alanınızı nasıl koruyoruz",
      subtitle:
        "Güvenlik, M10'un hesapları, çalışma alanlarını ve test sonuçlarını ele alış biçiminin bir parçasıdır.",
      sections: [
        {
          title: "Hesap güvenliği",
          items: [
            "Şifreler tuzlanmış bcrypt özetleri olarak saklanır; hiçbir zaman düz metin olarak saklanmaz veya e-postayla gönderilmez.",
            "Yeni kullanıcılar ve davet edilen yöneticiler şifrelerini e-postayla gönderilen, süresi sınırlı bir bağlantı üzerinden kendileri belirler.",
            "Giriş yanıtları, bir e-posta adresine ait hesap olup olmadığını belli etmeyecek şekilde tasarlanmıştır.",
          ],
        },
        {
          title: "Oturumlar ve erişim",
          items: [
            "Açık oturumlar, süresi dolan imzalı belirteçler (token) kullanır.",
            "Çalışma alanı oturumları ile platform sahibi oturumları ayrı ayrı oluşturulur; biri diğerinin yerine kullanılamaz.",
            "Roller, her kullanıcının çalışma alanında hangi özelliklere erişebileceğini belirler.",
          ],
        },
        {
          title: "Çalışma alanı ayrımı",
          paragraphs: [
            "Her proje, belge, test çalıştırması ve rapor tek bir çalışma alanına aittir. İstekler çalışma alanınıza göre denetlenir; böylece verileriniz diğer müşteriler tarafından görülemez.",
          ],
        },
        {
          title: "Raporlar ve dosyalar",
          paragraphs: [
            "Raporlar ve ekran görüntüleri özel bulut depolamada tutulur. Bir dosyayı indirdiğinizde M10, kalıcı ve herkese açık bir adres yerine kısa süre içinde geçerliliğini yitiren güvenli bir bağlantı sağlar.",
          ],
        },
        {
          title: "Güvenlik sorunu bildirme",
          paragraphs: [
            "M10'da bir güvenlik açığı bulduğunuzu düşünüyorsanız, lütfen ayrıntıları ve sorunu yeniden oluşturma adımlarını bize iletin. İnceleme fırsatı bulana kadar lütfen sorunu herkese açık paylaşmayın.",
          ],
        },
      ],
      contactTitle: "Bir güvenlik sorunu mu buldunuz?",
      contactDescription: "Bulduğunuzu bize iletin, inceleyelim.",
      contact: "Sorun bildir",
      related: "Gizlilik bilgilerini okuyun",
    },
  },
  de: {
    privacy: {
      eyebrow: "Datenschutz",
      title: "Datenschutz bei M10",
      subtitle:
        "Diese Seite erklärt, welche Informationen M10 verarbeitet, warum wir das tun und welche Möglichkeiten Sie haben.",
      sections: [
        {
          title: "Welche Informationen wir erfassen",
          items: [
            "Kontodaten: Ihr Name, Ihre E-Mail-Adresse, Ihre Rolle und der Arbeitsbereich (Mandant), zu dem Sie gehören.",
            "Anmeldedaten: Wir speichern nur einen Einweg-Hash Ihres Passworts, niemals das Passwort selbst.",
            "Inhalte des Arbeitsbereichs: Projekte, hochgeladene Dokumente, Testläufe, Screenshots und Berichte, die in Ihrem Arbeitsbereich erstellt werden.",
            "Kontaktnachrichten: Name, E-Mail-Adresse, Betreff und Nachricht, die Sie über unser Kontaktformular senden.",
          ],
        },
        {
          title: "Wie wir sie verwenden",
          items: [
            "Um Sie anzumelden und Ihre Sitzung zu schützen.",
            "Um die von Ihnen gestarteten Tests auszuführen und Ergebnisse sowie Berichte zu erstellen.",
            "Um Service-E-Mails zu senden, etwa Einladungen, Links zum Festlegen des Passworts und Antworten auf Ihre Nachrichten.",
            "Um Ihre Fragen zu beantworten.",
          ],
          paragraphs: ["Wir verkaufen Ihre personenbezogenen Daten nicht und nutzen sie nicht für Werbung."],
        },
        {
          title: "Dienstleister",
          paragraphs: [
            "Für den Betrieb nutzt M10 eine kleine Zahl von Infrastrukturanbietern, darunter Cloud-Speicher für Berichte und Screenshots, einen E-Mail-Versanddienst und einen KI-Anbieter, der hochgeladene Dokumente für Analysen verarbeitet. Diese Anbieter verarbeiten Daten ausschließlich zur Bereitstellung des Dienstes.",
          ],
        },
        {
          title: "Im Browser gespeicherte Daten",
          paragraphs: [
            "M10 speichert Ihre Anmeldesitzung und Ihre Spracheinstellung im lokalen Speicher Ihres Browsers, damit Sie zwischen Besuchen angemeldet bleiben. Beim Abmelden wird die Sitzung entfernt.",
          ],
        },
        {
          title: "Ihre Möglichkeiten",
          items: [
            "Sie können Ihre Profildaten in Ihrem Konto einsehen und aktualisieren.",
            "Die Administration Ihres Arbeitsbereichs verwaltet Benutzer und Inhalte.",
            "Für Fragen, Korrekturen oder die Löschung Ihrer Daten kontaktieren Sie uns über den Link unten.",
          ],
        },
        {
          title: "Änderungen dieser Seite",
          paragraphs: [
            "Wir können diese Seite anpassen, wenn sich die Plattform weiterentwickelt. Wesentliche Änderungen werden hier aufgeführt.",
          ],
        },
      ],
      contactTitle: "Fragen zum Datenschutz?",
      contactDescription: "Schreiben Sie uns, wir melden uns bei Ihnen.",
      contact: "Kontakt",
      related: "Mehr zur Sicherheit",
    },
    security: {
      eyebrow: "Sicherheit",
      title: "So schützen wir Ihren Arbeitsbereich",
      subtitle:
        "Sicherheit ist fester Bestandteil davon, wie M10 Konten, Arbeitsbereiche und Testergebnisse behandelt.",
      sections: [
        {
          title: "Kontosicherheit",
          items: [
            "Passwörter werden als gesalzene bcrypt-Hashes gespeichert und niemals im Klartext gespeichert oder per E-Mail versendet.",
            "Neue Benutzer und eingeladene Administratoren legen ihr Passwort selbst über einen zeitlich begrenzten Link per E-Mail fest.",
            "Antworten bei der Anmeldung verraten nicht, ob zu einer E-Mail-Adresse ein Konto existiert.",
          ],
        },
        {
          title: "Sitzungen und Zugriff",
          items: [
            "Angemeldete Sitzungen verwenden signierte Tokens mit Ablaufzeit.",
            "Sitzungen für Arbeitsbereiche und für Plattform-Owner werden getrennt ausgestellt und können nicht gegeneinander ausgetauscht werden.",
            "Rollen legen fest, auf welche Funktionen jeder Benutzer im Arbeitsbereich zugreifen kann.",
          ],
        },
        {
          title: "Trennung der Arbeitsbereiche",
          paragraphs: [
            "Jedes Projekt, Dokument, jeder Testlauf und jeder Bericht gehört zu genau einem Arbeitsbereich. Anfragen werden gegen Ihren Arbeitsbereich geprüft, sodass Ihre Daten für andere Kunden nicht sichtbar sind.",
          ],
        },
        {
          title: "Berichte und Dateien",
          paragraphs: [
            "Berichte und Screenshots liegen in privatem Cloud-Speicher. Beim Herunterladen erhalten Sie einen sicheren Link, der kurz danach abläuft, statt einer dauerhaften öffentlichen Adresse.",
          ],
        },
        {
          title: "Sicherheitslücken melden",
          paragraphs: [
            "Wenn Sie glauben, eine Sicherheitslücke in M10 gefunden zu haben, senden Sie uns bitte die Details und die Schritte zur Reproduktion. Bitte veröffentlichen Sie das Problem nicht, bevor wir es prüfen konnten.",
          ],
        },
      ],
      contactTitle: "Sicherheitsproblem gefunden?",
      contactDescription: "Teilen Sie uns mit, was Sie gefunden haben – wir gehen dem nach.",
      contact: "Problem melden",
      related: "Datenschutzinformationen lesen",
    },
  },
} satisfies Record<Lang, { privacy: LegalPageCopy; security: LegalPageCopy }>;
