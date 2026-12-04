import type { Lang } from "@/shared/stores/types";

// Documentation content. Inline formatting in text: **UI label** and `code`.
// UI labels quoted here must match the app's own translations for that language.

export type DocBlock =
  | { type: "p"; text: string }
  | { type: "steps"; items: string[] }
  | { type: "list"; items: string[] }
  | { type: "note"; tone: "info" | "warn"; text: string }
  | { type: "table"; head: string[]; rows: string[][] };

export interface DocSection {
  id: string;
  title: string;
  summary: string;
  blocks: DocBlock[];
}

export interface DocGroup {
  title: string;
  sections: DocSection[];
}

export interface DocsCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  search: string;
  noResults: string;
  onThisPage: string;
  contents: string;
  helpTitle: string;
  helpBody: string;
  contact: string;
  groups: DocGroup[];
}

const en: DocsCopy = {
  eyebrow: "Documentation",
  title: "M10 documentation",
  subtitle:
    "Guides for running manual and automated tests, working with AI test runs in MyTester, and managing your workspace.",
  search: "Search the docs…",
  noResults: "No sections match your search.",
  onThisPage: "On this page",
  contents: "Contents",
  helpTitle: "Can't find what you need?",
  helpBody: "Send us a message and our team will help you get set up.",
  contact: "Contact us",
  groups: [
    {
      title: "Getting started",
      sections: [
        {
          id: "overview",
          title: "Overview",
          summary: "What M10 does and how the workspace is organised.",
          blocks: [
            {
              type: "p",
              text: "M10 is a test automation platform for web applications. You can test pages by hand in real remote browsers, record tests and run them automatically, compare browsers pixel by pixel, and start AI test runs from a written prompt.",
            },
            {
              type: "p",
              text: "Everything happens inside your company's **workspace**. The left-hand menu takes you to each area:",
            },
            {
              type: "table",
              head: ["Area", "What it is for"],
              rows: [
                ["**Dashboard**", "Test activity, pass and fail rates and recent failures. Refreshes every 30 seconds."],
                ["**Test Environments**", "Manual testing (live, compare, visual, analytics) and automated testing (recorder, Selenium Grid)."],
                ["**MyTester**", "Projects, requirement documents and AI test runs with reports."],
                ["**Logs & Reports**", "Every test your team ran, its outcome and the reports it produced."],
                ["**User Management**, **Licenses**, **System Settings**", "Workspace administration."],
              ],
            },
          ],
        },
        {
          id: "sign-in",
          title: "Signing in",
          summary: "Joining a workspace from an invitation and signing in.",
          blocks: [
            {
              type: "steps",
              items: [
                "A workspace admin invites you from **User Management**. You receive an email with a link.",
                "Open the link and choose a password. The page shows which password rules are met as you type.",
                "Sign in at `/login` with your email address and password.",
              ],
            },
            {
              type: "note",
              tone: "info",
              text: "If you don't have an invitation, ask an admin of your workspace. Each person signs in with their own account.",
            },
          ],
        },
        {
          id: "roles",
          title: "Roles and permissions",
          summary: "What each role can see and do.",
          blocks: [
            {
              type: "table",
              head: ["Role", "Access"],
              rows: [
                ["**Admin**", "Full access, including managing users."],
                ["**Test Engineer**", "Creates and runs tests."],
                ["**Developer**", "Creates and runs tests."],
                ["**Standard User**", "Views results, cannot start tests."],
              ],
            },
            {
              type: "p",
              text: "If your role can only view results, test pages show a notice and the buttons that start or change tests are not available.",
            },
          ],
        },
      ],
    },
    {
      title: "Manual testing",
      sections: [
        {
          id: "live-testing",
          title: "Live testing",
          summary: "Use a real browser in the cloud from your own screen.",
          blocks: [
            {
              type: "steps",
              items: [
                "Go to **Test Environments** → **Manual Testing** → **Live Testing**.",
                "Enter the **URL**, then choose a **Browser** and a **Resolution**.",
                "Click **Start Session**. The remote browser appears in the page.",
                "Click the screen to type into the page. Use **Screenshot** to save what you see.",
                "Click **End Session** when you are done.",
              ],
            },
            {
              type: "p",
              text: "The **Console** panel collects the page's errors and warnings while you test. Past sessions are listed under **Recent Live Tests**.",
            },
          ],
        },
        {
          id: "compare",
          title: "Cross-browser compare",
          summary: "Drive several browsers at once and spot differences.",
          blocks: [
            {
              type: "steps",
              items: [
                "Open the **Compare** tab, enter a URL and select two or more browsers.",
                "Click **Run Comparison**.",
                "Keep **Synchronise input** on to send clicks, typing, scrolling and navigation to every browser.",
                "Click **Take Snapshot** to compare what each browser shows against the **reference** browser.",
              ],
            },
            {
              type: "p",
              text: "Each snapshot reports how many pixels differ and lists layout differences: elements that **moved**, were **resized**, are **missing** or are **extra**. Click **End Comparison** to close all browsers.",
            },
          ],
        },
        {
          id: "visual-testing",
          title: "Visual testing",
          summary: "Screenshots at several resolutions, checked against a baseline.",
          blocks: [
            {
              type: "steps",
              items: [
                "Open the **Visual Testing** tab and enter a URL.",
                "Pick the browsers and **Resolutions**. Turn on **Full-page screenshots** to capture the whole page.",
                "Optionally set **Wait before capture (ms)**, **Allowed difference (%)** and a **Reference browser**.",
                "Click **Generate Screenshots**.",
              ],
            },
            {
              type: "p",
              text: "Each screenshot is compared against its baseline and against the reference browser. The first time, there is no baseline yet: review the screenshot and click **Approve as Baseline**. Later runs pass or fail against it.",
            },
            {
              type: "note",
              tone: "info",
              text: "**Allowed difference (%)** controls how much may change before a screenshot fails. Raise it slightly for pages with small dynamic content.",
            },
          ],
        },
        {
          id: "page-analytics",
          title: "Page analytics",
          summary: "Core Web Vitals, errors and compatibility for a page or site.",
          blocks: [
            {
              type: "steps",
              items: [
                "Open the **Page Analytics** tab and enter a URL.",
                "Set **Pages to crawl (same site)** to analyse more than one page.",
                "Click **Generate Analytics**.",
              ],
            },
            {
              type: "p",
              text: "The report shows a score, Core Web Vitals and a list of issues. Filter the issues by category (network, JavaScript, HTML, CSS, compatibility, performance, SEO, accessibility, security) and by severity (error, warning, info).",
            },
          ],
        },
      ],
    },
    {
      title: "Automated testing",
      sections: [
        {
          id: "recorder",
          title: "Recording a test",
          summary: "Turn what you do in a browser into a repeatable test.",
          blocks: [
            {
              type: "p",
              text: "Go to **Test Environments** → **Automated Testing** → **Test Recorder**. There are three ways to create a test:",
            },
            {
              type: "list",
              items: [
                "**New Test**: give it a name and start URL, then record in a remote browser.",
                "**Browser Extension**: record in your own browser (see below).",
                "**Import Chrome Recording**: import a recording made with the Chrome DevTools Recorder.",
              ],
            },
            {
              type: "steps",
              items: [
                "Click **Record**. Every interaction with the page becomes a step.",
                "Switch to **Pause** to act without recording, or **Pick element** to inspect an element's locators.",
                "Use **Add assertion** to check text, visibility, values, the URL, the title or the number of matches.",
                "Click **Stop and Save**.",
              ],
            },
            {
              type: "p",
              text: "In the step editor, each step keeps several locators. The first is primary; the others are backups captured while recording. You can mark a step as optional, set its timeout and add a description.",
            },
          ],
        },
        {
          id: "signed-in",
          title: "Testing signed-in pages",
          summary: "Start recordings and runs from a saved session.",
          blocks: [
            {
              type: "steps",
              items: [
                "Sign in to your application inside the recording browser.",
                "Click **Save signed-in session**.",
                "Turn on **Start signed in (saved session)** so recordings and runs begin already signed in.",
              ],
            },
            {
              type: "note",
              tone: "info",
              text: "Saved sessions are stored encrypted and are never included in exports. Use **Forget saved session** to remove one.",
            },
          ],
        },
        {
          id: "running",
          title: "Running tests and suites",
          summary: "Run tests on several browsers, in Playwright or on your own grid.",
          blocks: [
            {
              type: "p",
              text: "Choose the browsers under **Run on browsers** and where to run: on Playwright, or on one of your connected Selenium Grids. Group tests into **Test Suites** to run them together.",
            },
            {
              type: "p",
              text: "Each run shows every step with its attempts and which locator found the element. A run is a **strict pass** when every step passed without healing.",
            },
          ],
        },
        {
          id: "self-healing",
          title: "Self-healing locators",
          summary: "How M10 keeps tests working when the page changes.",
          blocks: [
            {
              type: "p",
              text: "When the primary locator no longer matches, M10 tries the backup locators. If similarity healing is allowed, it can also find the element by its similarity to what was recorded.",
            },
            {
              type: "p",
              text: "A healed step shows a **Repair suggestion** on the run page. **Accept** makes the new locator primary and keeps the old ones as backups; **Reject** leaves the test unchanged.",
            },
            {
              type: "p",
              text: "Tune this under **Healing settings**: allow similarity healing, the minimum score, the minimum margin to the runner-up, retries for flaky-test detection, and extra test-id attributes. **Selector Health** shows pass rate, strict pass rate, flaky rate and the steps repaired most often.",
            },
          ],
        },
        {
          id: "extension-export",
          title: "Browser extension and export",
          summary: "Record in your own browser and take tests elsewhere.",
          blocks: [
            {
              type: "steps",
              items: [
                "Install the M10 browser extension.",
                "Open the **Browser Extension** panel in the Test Recorder and copy the **Service URL** and **Access token**.",
                "Paste both into the extension's Connection settings.",
              ],
            },
            {
              type: "note",
              tone: "warn",
              text: "The access token expires when your M10 session does. If the extension stops connecting, copy a fresh token.",
            },
            {
              type: "p",
              text: "Use **Export** to download a test as code: Playwright (TypeScript), Selenium (JavaScript), Python, Java, C# or Ruby.",
            },
          ],
        },
        {
          id: "selenium-grid",
          title: "Selenium Grid",
          summary: "Connect and manage your own Selenium Grids.",
          blocks: [
            {
              type: "steps",
              items: [
                "Open **Automated Testing** → **Selenium Grid**.",
                "Click **Connect a Grid** and enter its details.",
                "Once connected, the grid can be chosen when you run tests and suites.",
              ],
            },
            {
              type: "p",
              text: "For each grid you can see its nodes and running sessions. **Drain** a node to stop it taking new sessions, or **Stop** a running session.",
            },
          ],
        },
      ],
    },
    {
      title: "AI testing",
      sections: [
        {
          id: "mytester",
          title: "MyTester",
          summary: "Projects, requirement documents and AI test runs.",
          blocks: [
            {
              type: "steps",
              items: [
                "Open **MyTester** and **Create a project**. The slug may contain letters, numbers and hyphens.",
                "Use **Upload project document** to add requirement or design documents that describe the application.",
                "Under **Run a test**, enter the **Application URL** and a **Test prompt** describing what to check.",
                "Optionally attach a baseline screenshot (PNG or JPEG), then click **Start test**.",
              ],
            },
            {
              type: "p",
              text: "Runs appear under **Test runs** with their status and refresh automatically. When a run completes, open its report from the list.",
            },
            {
              type: "note",
              tone: "info",
              text: "Report links are secure and time-limited. If a link no longer works, open the report again from the run list.",
            },
          ],
        },
      ],
    },
    {
      title: "Administration",
      sections: [
        {
          id: "users",
          title: "Managing users",
          summary: "Invite people, assign roles and control access.",
          blocks: [
            {
              type: "p",
              text: "Admins invite people from **User Management** and choose their role. Invited people appear as **Invitation pending** until they set a password.",
            },
            {
              type: "p",
              text: "You can change a user's role or deactivate them at any time. You cannot change your own role or status.",
            },
          ],
        },
        {
          id: "licenses",
          title: "Licenses and logs",
          summary: "Seats, plans and the history of your team's tests.",
          blocks: [
            {
              type: "p",
              text: "**Licenses** shows your workspace's licenses and seats. Admins can request a plan from there.",
            },
            {
              type: "p",
              text: "**Logs & Reports** has three tabs: **Activity Log**, **Analytics** and **Reports**.",
            },
          ],
        },
        {
          id: "settings",
          title: "System settings",
          summary: "Workspace configuration and password policy.",
          blocks: [
            {
              type: "p",
              text: "**System Settings** is split into General, Security, API and System Health. Under Security you set the password policy, for example requiring uppercase and lowercase letters, numbers and special characters.",
            },
          ],
        },
      ],
    },
    {
      title: "Help",
      sections: [
        {
          id: "troubleshooting",
          title: "Troubleshooting",
          summary: "Answers to common problems.",
          blocks: [
            {
              type: "table",
              head: ["Problem", "What to do"],
              rows: [
                ["I can see results but can't start tests.", "Your role is **Standard User**. Ask an admin for the Test Engineer or Developer role."],
                ["The browser extension stopped connecting.", "Its access token expired with your session. Copy a new one from the **Browser Extension** panel."],
                ["A report link doesn't open.", "Report links are time-limited. Open the report again from the run list."],
                ["A visual test fails on tiny changes.", "Raise **Allowed difference (%)** slightly, or approve the new screenshot as the baseline."],
              ],
            },
          ],
        },
      ],
    },
  ],
};

const tr: DocsCopy = {
  eyebrow: "Dokümantasyon",
  title: "M10 dokümantasyonu",
  subtitle:
    "Manuel ve otomatik testleri çalıştırma, MyTester ile yapay zekâ destekli test çalıştırma ve çalışma alanınızı yönetme rehberleri.",
  search: "Dokümanlarda ara…",
  noResults: "Aramanızla eşleşen bölüm yok.",
  onThisPage: "Bu sayfada",
  contents: "İçindekiler",
  helpTitle: "Aradığınızı bulamadınız mı?",
  helpBody: "Bize bir mesaj gönderin, ekibimiz kurulumda size yardımcı olsun.",
  contact: "Bize ulaşın",
  groups: [
    {
      title: "Başlarken",
      sections: [
        {
          id: "overview",
          title: "Genel bakış",
          summary: "M10'un ne yaptığı ve çalışma alanının nasıl düzenlendiği.",
          blocks: [
            {
              type: "p",
              text: "M10, web uygulamaları için bir test otomasyon platformudur. Sayfaları gerçek uzak tarayıcılarda elle test edebilir, testleri kaydedip otomatik çalıştırabilir, tarayıcıları piksel piksel karşılaştırabilir ve yazılı bir istemle yapay zekâ destekli test başlatabilirsiniz.",
            },
            {
              type: "p",
              text: "Her şey şirketinizin **çalışma alanı** içinde gerçekleşir. Sol menü sizi her bölüme götürür:",
            },
            {
              type: "table",
              head: ["Bölüm", "Ne işe yarar"],
              rows: [
                ["**Dashboard**", "Test etkinliği, başarı ve hata oranları ve son hatalar. 30 saniyede bir yenilenir."],
                ["**Test Ortamları**", "Manuel test (canlı, karşılaştırma, görsel, analitik) ve otomatik test (kaydedici, Selenium Grid)."],
                ["**MyTester**", "Projeler, gereksinim dokümanları ve raporlu yapay zekâ test çalıştırmaları."],
                ["**Loglar & Raporlar**", "Ekibinizin çalıştırdığı her test, sonucu ve ürettiği raporlar."],
                ["**Kullanıcı Yönetimi**, **Lisans Yönetimi**, **Sistem Ayarları**", "Çalışma alanı yönetimi."],
              ],
            },
          ],
        },
        {
          id: "sign-in",
          title: "Giriş yapma",
          summary: "Davetle çalışma alanına katılma ve giriş yapma.",
          blocks: [
            {
              type: "steps",
              items: [
                "Bir çalışma alanı yöneticisi sizi **Kullanıcı Yönetimi** sayfasından davet eder. Bağlantı içeren bir e-posta alırsınız.",
                "Bağlantıyı açın ve bir şifre belirleyin. Sayfa, siz yazarken hangi şifre kurallarının karşılandığını gösterir.",
                "`/login` adresinden e-posta adresiniz ve şifrenizle giriş yapın.",
              ],
            },
            {
              type: "note",
              tone: "info",
              text: "Davetiniz yoksa çalışma alanınızın bir yöneticisine başvurun. Herkes kendi hesabıyla giriş yapar.",
            },
          ],
        },
        {
          id: "roles",
          title: "Roller ve yetkiler",
          summary: "Her rolün neyi görebildiği ve yapabildiği.",
          blocks: [
            {
              type: "table",
              head: ["Rol", "Erişim"],
              rows: [
                ["**Yönetici**", "Kullanıcı yönetimi dahil tam erişim."],
                ["**Test Mühendisi**", "Test oluşturur ve çalıştırır."],
                ["**Geliştirici**", "Test oluşturur ve çalıştırır."],
                ["**Standart Kullanıcı**", "Sonuçları görür, test başlatamaz."],
              ],
            },
            {
              type: "p",
              text: "Rolünüz yalnızca sonuçları görmeye izin veriyorsa test sayfalarında bir uyarı görünür ve test başlatan veya değiştiren düğmeler kullanılamaz.",
            },
          ],
        },
      ],
    },
    {
      title: "Manuel test",
      sections: [
        {
          id: "live-testing",
          title: "Canlı test",
          summary: "Buluttaki gerçek bir tarayıcıyı kendi ekranınızdan kullanın.",
          blocks: [
            {
              type: "steps",
              items: [
                "**Test Ortamları** → **Manuel Test** → **Canlı Test** bölümüne gidin.",
                "**URL**'yi girin, ardından bir **Tarayıcı** ve **Çözünürlük** seçin.",
                "**Oturumu Başlat**'a tıklayın. Uzak tarayıcı sayfada görünür.",
                "Sayfaya yazmak için ekrana tıklayın. Gördüğünüzü kaydetmek için **Ekran görüntüsü** kullanın.",
                "İşiniz bitince **Oturumu Bitir**'e tıklayın.",
              ],
            },
            {
              type: "p",
              text: "**Konsol** paneli, test sırasında sayfanın hata ve uyarılarını toplar. Geçmiş oturumlar **Son Canlı Testler** altında listelenir.",
            },
          ],
        },
        {
          id: "compare",
          title: "Tarayıcılar arası karşılaştırma",
          summary: "Birden fazla tarayıcıyı aynı anda kullanın ve farkları yakalayın.",
          blocks: [
            {
              type: "steps",
              items: [
                "**Karşılaştır** sekmesini açın, bir URL girin ve iki veya daha fazla tarayıcı seçin.",
                "**Karşılaştır** düğmesine tıklayın.",
                "Tıklama, yazma, kaydırma ve gezinmeyi tüm tarayıcılara göndermek için **Girdiyi eşitle** açık kalsın.",
                "Her tarayıcının görüntüsünü **referans** tarayıcıyla karşılaştırmak için **Anlık Görüntü Al**'a tıklayın.",
              ],
            },
            {
              type: "p",
              text: "Her anlık görüntü, kaç pikselin farklı olduğunu ve yerleşim farklarını listeler: **taşınan**, **yeniden boyutlanan**, **eksik** veya **fazla** öğeler. Tüm tarayıcıları kapatmak için **Karşılaştırmayı Bitir**'e tıklayın.",
            },
          ],
        },
        {
          id: "visual-testing",
          title: "Görsel test",
          summary: "Birden çok çözünürlükte ekran görüntüleri, temel görüntüyle karşılaştırılır.",
          blocks: [
            {
              type: "steps",
              items: [
                "**Görsel Test** sekmesini açın ve bir URL girin.",
                "Tarayıcıları ve çözünürlükleri seçin. Sayfanın tamamını almak için **Tam sayfa ekran görüntüsü**'nü açın.",
                "İsterseniz bekleme süresini, **İzin verilen fark (%)** değerini ve bir **Referans tarayıcı** belirleyin.",
                "**Ekran Görüntüsü Al**'a tıklayın.",
              ],
            },
            {
              type: "p",
              text: "Her ekran görüntüsü kendi temel görüntüsüyle ve referans tarayıcıyla karşılaştırılır. İlk seferde henüz temel görüntü yoktur: görüntüyü inceleyin ve **Temel Olarak Onayla**'ya tıklayın. Sonraki çalıştırmalar buna göre geçer veya kalır.",
            },
            {
              type: "note",
              tone: "info",
              text: "**İzin verilen fark (%)**, bir görüntü başarısız sayılmadan önce ne kadar değişebileceğini belirler. Küçük dinamik içerikli sayfalarda biraz artırın.",
            },
          ],
        },
        {
          id: "page-analytics",
          title: "Sayfa analitiği",
          summary: "Bir sayfa veya site için Core Web Vitals, hatalar ve uyumluluk.",
          blocks: [
            {
              type: "steps",
              items: [
                "**Sayfa Analitiği** sekmesini açın ve bir URL girin.",
                "Birden fazla sayfayı incelemek için **Taranacak sayfa (aynı site)** değerini ayarlayın.",
                "**Analiz Oluştur**'a tıklayın.",
              ],
            },
            {
              type: "p",
              text: "Rapor bir puan, Core Web Vitals ve sorun listesi gösterir. Sorunları kategoriye (ağ, JavaScript, HTML, CSS, uyumluluk, performans, SEO, erişilebilirlik, güvenlik) ve önem derecesine (hata, uyarı, bilgi) göre filtreleyin.",
            },
          ],
        },
      ],
    },
    {
      title: "Otomatik test",
      sections: [
        {
          id: "recorder",
          title: "Test kaydetme",
          summary: "Tarayıcıda yaptıklarınızı tekrarlanabilir bir teste dönüştürün.",
          blocks: [
            {
              type: "p",
              text: "**Test Ortamları** → **Otomatik Test** → **Test Kaydedici** bölümüne gidin. Test oluşturmanın üç yolu vardır:",
            },
            {
              type: "list",
              items: [
                "**Yeni Test**: bir ad ve başlangıç URL'si verin, ardından uzak tarayıcıda kaydedin.",
                "**Tarayıcı Eklentisi**: kendi tarayıcınızda kaydedin (aşağıya bakın).",
                "**Chrome Kaydını İçe Aktar**: Chrome DevTools Recorder ile yapılmış bir kaydı içe aktarın.",
              ],
            },
            {
              type: "steps",
              items: [
                "Kaydı başlatın. Sayfayla her etkileşim bir adıma dönüşür.",
                "Kaydetmeden işlem yapmak için duraklatın veya bir öğenin konum belirleyicilerini görmek için öğe seçin.",
                "Metni, görünürlüğü, değerleri, URL'yi, başlığı veya eşleşme sayısını kontrol etmek için **Doğrulama ekle**'yi kullanın.",
                "**Durdur ve Kaydet**'e tıklayın.",
              ],
            },
            {
              type: "p",
              text: "Adım düzenleyicide her adım birden fazla konum belirleyici tutar. İlki birincildir; diğerleri kayıt sırasında alınan yedeklerdir. Bir adımı isteğe bağlı yapabilir, zaman aşımını ayarlayabilir ve açıklama ekleyebilirsiniz.",
            },
          ],
        },
        {
          id: "signed-in",
          title: "Giriş gerektiren sayfaları test etme",
          summary: "Kayıt ve çalıştırmaları kayıtlı bir oturumdan başlatın.",
          blocks: [
            {
              type: "steps",
              items: [
                "Kayıt tarayıcısında uygulamanıza giriş yapın.",
                "**Oturumu kaydet**'e tıklayın.",
                "Kayıt ve çalıştırmaların oturum açmış olarak başlaması için **Oturum açmış başla (kayıtlı oturum)** seçeneğini açın.",
              ],
            },
            {
              type: "note",
              tone: "info",
              text: "Kayıtlı oturumlar şifrelenmiş olarak saklanır ve dışa aktarımlara asla dahil edilmez. Kaldırmak için kayıtlı oturumu silebilirsiniz.",
            },
          ],
        },
        {
          id: "running",
          title: "Testleri ve test takımlarını çalıştırma",
          summary: "Testleri birden fazla tarayıcıda, Playwright'ta veya kendi grid'inizde çalıştırın.",
          blocks: [
            {
              type: "p",
              text: "**Çalıştırılacak tarayıcılar** altında tarayıcıları ve nerede çalışacağını seçin: Playwright'ta veya bağlı Selenium Grid'lerinizden birinde. Testleri birlikte çalıştırmak için test takımları oluşturun.",
            },
            {
              type: "p",
              text: "Her çalıştırma, her adımı denemeleriyle ve öğeyi hangi konum belirleyicinin bulduğuyla gösterir. Tüm adımlar onarım gerekmeden geçtiyse çalıştırma **katı geçiş** sayılır.",
            },
          ],
        },
        {
          id: "self-healing",
          title: "Kendini onaran konum belirleyiciler",
          summary: "Sayfa değiştiğinde M10'un testleri nasıl çalışır tuttuğu.",
          blocks: [
            {
              type: "p",
              text: "Birincil konum belirleyici artık eşleşmediğinde M10 yedekleri dener. Benzerlik onarımına izin verildiyse öğeyi kaydedilen haline benzerliğinden de bulabilir.",
            },
            {
              type: "p",
              text: "Onarılan bir adım, çalıştırma sayfasında bir onarım önerisi gösterir. **Kabul Et** yeni konum belirleyiciyi birincil yapar ve eskileri yedek olarak tutar; **Reddet** testi değiştirmez.",
            },
            {
              type: "p",
              text: "Bunu onarım ayarlarından düzenleyin: **Benzerlik onarımına izin ver**, en düşük puan, ikinciye olan en düşük fark, **Tekrar sayısı (kararsızlık tespiti)** ve ek test-id öznitelikleri. Seçici sağlığı ekranı başarı oranını, katı başarı oranını, kararsızlık oranını ve en sık onarılan adımları gösterir.",
            },
          ],
        },
        {
          id: "extension-export",
          title: "Tarayıcı eklentisi ve dışa aktarma",
          summary: "Kendi tarayıcınızda kaydedin ve testleri başka yerlere taşıyın.",
          blocks: [
            {
              type: "steps",
              items: [
                "M10 tarayıcı eklentisini yükleyin.",
                "Test Kaydedici'de **Tarayıcı Eklentisi** panelini açın ve servis URL'sini ve erişim anahtarını kopyalayın.",
                "İkisini de eklentinin bağlantı ayarlarına yapıştırın.",
              ],
            },
            {
              type: "note",
              tone: "warn",
              text: "Erişim anahtarı, M10 oturumunuzla birlikte sona erer. Eklenti bağlanmayı bırakırsa yeni bir anahtar kopyalayın.",
            },
            {
              type: "p",
              text: "Bir testi kod olarak indirmek için dışa aktarmayı kullanın: Playwright (TypeScript), Selenium (JavaScript), Python, Java, C# veya Ruby.",
            },
          ],
        },
        {
          id: "selenium-grid",
          title: "Selenium Grid",
          summary: "Kendi Selenium Grid'lerinizi bağlayın ve yönetin.",
          blocks: [
            {
              type: "steps",
              items: [
                "**Otomatik Test** → **Selenium Grid** bölümünü açın.",
                "**Grid Bağla**'ya tıklayın ve bilgilerini girin.",
                "Bağlandıktan sonra grid, test ve test takımı çalıştırırken seçilebilir.",
              ],
            },
            {
              type: "p",
              text: "Her grid için düğümleri ve çalışan oturumları görebilirsiniz. Bir düğümün yeni oturum almasını durdurmak için **Boşalt**, çalışan bir oturumu sonlandırmak için **Durdur**'u kullanın.",
            },
          ],
        },
      ],
    },
    {
      title: "Yapay zekâ ile test",
      sections: [
        {
          id: "mytester",
          title: "MyTester",
          summary: "Projeler, gereksinim dokümanları ve yapay zekâ test çalıştırmaları.",
          blocks: [
            {
              type: "steps",
              items: [
                "**MyTester**'ı açın ve **Proje oluştur**. Kısa ad yalnızca harf, rakam ve kısa çizgi içerebilir.",
                "Uygulamayı tanımlayan gereksinim veya tasarım dokümanlarını eklemek için **Proje dokümanı yükle**'yi kullanın.",
                "**Test çalıştır** altında **Uygulama URL'si**'ni ve neyin kontrol edileceğini anlatan bir **Test istemi** girin.",
                "İsterseniz bir temel ekran görüntüsü (PNG veya JPEG) ekleyin, ardından **Testi başlat**'a tıklayın.",
              ],
            },
            {
              type: "p",
              text: "Çalıştırmalar durumlarıyla birlikte **Test çalıştırmaları** altında görünür ve otomatik yenilenir. Bir çalıştırma tamamlandığında raporunu listeden açın.",
            },
            {
              type: "note",
              tone: "info",
              text: "Rapor bağlantıları güvenlidir ve süreyle sınırlıdır. Bir bağlantı artık çalışmıyorsa raporu çalıştırma listesinden yeniden açın.",
            },
          ],
        },
      ],
    },
    {
      title: "Yönetim",
      sections: [
        {
          id: "users",
          title: "Kullanıcıları yönetme",
          summary: "Kişileri davet edin, rol atayın ve erişimi yönetin.",
          blocks: [
            {
              type: "p",
              text: "Yöneticiler kişileri **Kullanıcı Yönetimi**'nden davet eder ve rollerini seçer. Davet edilen kişiler şifre belirleyene kadar **Davet bekliyor** olarak görünür.",
            },
            {
              type: "p",
              text: "Bir kullanıcının rolünü istediğiniz zaman değiştirebilir veya hesabını devre dışı bırakabilirsiniz. Kendi rolünüzü veya durumunuzu değiştiremezsiniz.",
            },
          ],
        },
        {
          id: "licenses",
          title: "Lisanslar ve loglar",
          summary: "Koltuklar, planlar ve ekibinizin test geçmişi.",
          blocks: [
            {
              type: "p",
              text: "**Lisans Yönetimi**, çalışma alanınızın lisanslarını ve koltuklarını gösterir. Yöneticiler buradan plan talep edebilir.",
            },
            {
              type: "p",
              text: "**Loglar & Raporlar** sayfasında etkinlik günlüğü, analitik ve raporlar için üç sekme vardır.",
            },
          ],
        },
        {
          id: "settings",
          title: "Sistem ayarları",
          summary: "Çalışma alanı yapılandırması ve şifre politikası.",
          blocks: [
            {
              type: "p",
              text: "**Sistem Ayarları**; Genel, Güvenlik, API ve Sistem Sağlığı bölümlerine ayrılır. Güvenlik altında şifre politikasını belirlersiniz; örneğin büyük ve küçük harf, rakam ve özel karakter zorunluluğu.",
            },
          ],
        },
      ],
    },
    {
      title: "Yardım",
      sections: [
        {
          id: "troubleshooting",
          title: "Sorun giderme",
          summary: "Sık karşılaşılan sorunlara yanıtlar.",
          blocks: [
            {
              type: "table",
              head: ["Sorun", "Ne yapmalı"],
              rows: [
                ["Sonuçları görüyorum ama test başlatamıyorum.", "Rolünüz **Standart Kullanıcı**. Bir yöneticiden Test Mühendisi veya Geliştirici rolünü isteyin."],
                ["Tarayıcı eklentisi bağlanmayı bıraktı.", "Erişim anahtarının süresi oturumunuzla birlikte doldu. **Tarayıcı Eklentisi** panelinden yenisini kopyalayın."],
                ["Bir rapor bağlantısı açılmıyor.", "Rapor bağlantıları süreyle sınırlıdır. Raporu çalıştırma listesinden yeniden açın."],
                ["Görsel test çok küçük değişikliklerde başarısız oluyor.", "**İzin verilen fark (%)** değerini biraz artırın veya yeni görüntüyü temel olarak onaylayın."],
              ],
            },
          ],
        },
      ],
    },
  ],
};

const de: DocsCopy = {
  eyebrow: "Dokumentation",
  title: "M10-Dokumentation",
  subtitle:
    "Anleitungen zum manuellen und automatisierten Testen, zu KI-Testläufen mit MyTester und zur Verwaltung Ihres Workspaces.",
  search: "Dokumentation durchsuchen…",
  noResults: "Keine Abschnitte passen zu Ihrer Suche.",
  onThisPage: "Auf dieser Seite",
  contents: "Inhalt",
  helpTitle: "Nicht gefunden, was Sie suchen?",
  helpBody: "Schreiben Sie uns, und unser Team hilft Ihnen bei der Einrichtung.",
  contact: "Kontakt aufnehmen",
  groups: [
    {
      title: "Erste Schritte",
      sections: [
        {
          id: "overview",
          title: "Überblick",
          summary: "Was M10 macht und wie der Workspace aufgebaut ist.",
          blocks: [
            {
              type: "p",
              text: "M10 ist eine Testautomatisierungsplattform für Webanwendungen. Sie können Seiten manuell in echten Remote-Browsern testen, Tests aufnehmen und automatisch ausführen, Browser pixelgenau vergleichen und KI-Testläufe über einen geschriebenen Prompt starten.",
            },
            {
              type: "p",
              text: "Alles findet im **Workspace** Ihres Unternehmens statt. Das linke Menü führt zu den einzelnen Bereichen:",
            },
            {
              type: "table",
              head: ["Bereich", "Wofür"],
              rows: [
                ["**Dashboard**", "Testaktivität, Erfolgs- und Fehlerquoten und aktuelle Fehler. Aktualisiert sich alle 30 Sekunden."],
                ["**Test-Umgebungen**", "Manuelles Testen (Live, Vergleich, visuell, Analyse) und automatisiertes Testen (Recorder, Selenium Grid)."],
                ["**MyTester**", "Projekte, Anforderungsdokumente und KI-Testläufe mit Berichten."],
                ["**Logs & Berichte**", "Jeder Test Ihres Teams, sein Ergebnis und die erzeugten Berichte."],
                ["**Benutzerverwaltung**, **Lizenzen**, **Systemeinstellungen**", "Verwaltung des Workspaces."],
              ],
            },
          ],
        },
        {
          id: "sign-in",
          title: "Anmelden",
          summary: "Per Einladung einem Workspace beitreten und anmelden.",
          blocks: [
            {
              type: "steps",
              items: [
                "Ein Workspace-Admin lädt Sie über die **Benutzerverwaltung** ein. Sie erhalten eine E-Mail mit einem Link.",
                "Öffnen Sie den Link und wählen Sie ein Passwort. Die Seite zeigt beim Tippen, welche Passwortregeln erfüllt sind.",
                "Melden Sie sich unter `/login` mit E-Mail-Adresse und Passwort an.",
              ],
            },
            {
              type: "note",
              tone: "info",
              text: "Ohne Einladung wenden Sie sich an einen Admin Ihres Workspaces. Jede Person meldet sich mit ihrem eigenen Konto an.",
            },
          ],
        },
        {
          id: "roles",
          title: "Rollen und Berechtigungen",
          summary: "Was jede Rolle sehen und tun kann.",
          blocks: [
            {
              type: "table",
              head: ["Rolle", "Zugriff"],
              rows: [
                ["**Admin**", "Vollzugriff, inklusive Benutzerverwaltung."],
                ["**Testingenieur**", "Erstellt und startet Tests."],
                ["**Entwickler**", "Erstellt und startet Tests."],
                ["**Standardbenutzer**", "Sieht Ergebnisse, kann keine Tests starten."],
              ],
            },
            {
              type: "p",
              text: "Darf Ihre Rolle nur Ergebnisse ansehen, zeigen die Testseiten einen Hinweis, und die Schaltflächen zum Starten oder Ändern von Tests sind nicht verfügbar.",
            },
          ],
        },
      ],
    },
    {
      title: "Manuelles Testen",
      sections: [
        {
          id: "live-testing",
          title: "Live-Test",
          summary: "Einen echten Browser in der Cloud vom eigenen Bildschirm aus bedienen.",
          blocks: [
            {
              type: "steps",
              items: [
                "Öffnen Sie **Test-Umgebungen** → **Manuelles Testen** → **Live-Test**.",
                "Geben Sie die **URL** ein und wählen Sie **Browser** und **Auflösung**.",
                "Klicken Sie auf **Sitzung starten**. Der Remote-Browser erscheint auf der Seite.",
                "Klicken Sie auf den Bildschirm, um in die Seite zu tippen. Mit **Screenshot** speichern Sie die Ansicht.",
                "Klicken Sie auf **Sitzung beenden**, wenn Sie fertig sind.",
              ],
            },
            {
              type: "p",
              text: "Das **Konsole**-Panel sammelt während des Tests die Fehler und Warnungen der Seite. Frühere Sitzungen stehen unter **Letzte Live-Tests**.",
            },
          ],
        },
        {
          id: "compare",
          title: "Browservergleich",
          summary: "Mehrere Browser gleichzeitig steuern und Unterschiede finden.",
          blocks: [
            {
              type: "steps",
              items: [
                "Öffnen Sie den Tab **Vergleichen**, geben Sie eine URL ein und wählen Sie zwei oder mehr Browser.",
                "Klicken Sie auf **Vergleich starten**.",
                "Lassen Sie **Eingaben synchronisieren** aktiv, damit Klicks, Tippen, Scrollen und Navigation an alle Browser gehen.",
                "Mit **Snapshot erstellen** vergleichen Sie die Anzeige jedes Browsers mit dem **Referenz**-Browser.",
              ],
            },
            {
              type: "p",
              text: "Jeder Snapshot zeigt, wie viele Pixel abweichen, und listet Layoutunterschiede auf: Elemente, die **verschoben**, **in der Größe geändert**, **fehlend** oder **zusätzlich** sind. **Vergleich beenden** schließt alle Browser.",
            },
          ],
        },
        {
          id: "visual-testing",
          title: "Visueller Test",
          summary: "Screenshots in mehreren Auflösungen, geprüft gegen eine Referenz.",
          blocks: [
            {
              type: "steps",
              items: [
                "Öffnen Sie den Tab **Visueller Test** und geben Sie eine URL ein.",
                "Wählen Sie Browser und Auflösungen. Aktivieren Sie **Ganzseitige Screenshots**, um die ganze Seite zu erfassen.",
                "Legen Sie optional eine Wartezeit, die **Erlaubte Abweichung (%)** und einen **Referenzbrowser** fest.",
                "Klicken Sie auf **Screenshots erstellen**.",
              ],
            },
            {
              type: "p",
              text: "Jeder Screenshot wird mit seiner Referenz und mit dem Referenzbrowser verglichen. Beim ersten Mal gibt es noch keine Referenz: Prüfen Sie den Screenshot und klicken Sie auf **Als Referenz übernehmen**. Spätere Läufe bestehen oder scheitern dagegen.",
            },
            {
              type: "note",
              tone: "info",
              text: "**Erlaubte Abweichung (%)** legt fest, wie viel sich ändern darf, bevor ein Screenshot fehlschlägt. Erhöhen Sie den Wert leicht bei Seiten mit kleinen dynamischen Inhalten.",
            },
          ],
        },
        {
          id: "page-analytics",
          title: "Seitenanalyse",
          summary: "Core Web Vitals, Fehler und Kompatibilität für eine Seite oder Website.",
          blocks: [
            {
              type: "steps",
              items: [
                "Öffnen Sie den Tab **Seitenanalyse** und geben Sie eine URL ein.",
                "Mit **Zu crawlende Seiten (gleiche Website)** analysieren Sie mehr als eine Seite.",
                "Klicken Sie auf **Analyse generieren**.",
              ],
            },
            {
              type: "p",
              text: "Der Bericht zeigt eine Bewertung, Core Web Vitals und eine Liste von Problemen. Filtern Sie nach Kategorie (Netzwerk, JavaScript, HTML, CSS, Kompatibilität, Performance, SEO, Barrierefreiheit, Sicherheit) und nach Schweregrad (Fehler, Warnung, Info).",
            },
          ],
        },
      ],
    },
    {
      title: "Automatisiertes Testen",
      sections: [
        {
          id: "recorder",
          title: "Einen Test aufnehmen",
          summary: "Aus Ihren Aktionen im Browser einen wiederholbaren Test machen.",
          blocks: [
            {
              type: "p",
              text: "Öffnen Sie **Test-Umgebungen** → **Automatisiertes Testen** → **Test-Recorder**. Es gibt drei Wege, einen Test anzulegen:",
            },
            {
              type: "list",
              items: [
                "**Neuer Test**: Name und Start-URL angeben, dann im Remote-Browser aufnehmen.",
                "**Browser-Erweiterung**: im eigenen Browser aufnehmen (siehe unten).",
                "**Chrome-Aufnahme importieren**: eine Aufnahme aus dem Chrome DevTools Recorder importieren.",
              ],
            },
            {
              type: "steps",
              items: [
                "Starten Sie die Aufnahme. Jede Interaktion mit der Seite wird zu einem Schritt.",
                "Pausieren Sie, um ohne Aufnahme zu handeln, oder wählen Sie ein Element, um seine Locator zu sehen.",
                "Mit **Prüfung hinzufügen** prüfen Sie Text, Sichtbarkeit, Werte, URL, Titel oder Anzahl der Treffer.",
                "Klicken Sie auf **Beenden und speichern**.",
              ],
            },
            {
              type: "p",
              text: "Im Schritteditor behält jeder Schritt mehrere Locator. Der erste ist primär, die anderen sind bei der Aufnahme erfasste Reserven. Sie können einen Schritt optional machen, sein Timeout festlegen und eine Beschreibung hinzufügen.",
            },
          ],
        },
        {
          id: "signed-in",
          title: "Angemeldete Seiten testen",
          summary: "Aufnahmen und Läufe aus einer gespeicherten Sitzung starten.",
          blocks: [
            {
              type: "steps",
              items: [
                "Melden Sie sich im Aufnahme-Browser bei Ihrer Anwendung an.",
                "Klicken Sie auf **Angemeldete Sitzung speichern**.",
                "Aktivieren Sie **Angemeldet starten (gespeicherte Sitzung)**, damit Aufnahmen und Läufe bereits angemeldet beginnen.",
              ],
            },
            {
              type: "note",
              tone: "info",
              text: "Gespeicherte Sitzungen werden verschlüsselt abgelegt und nie exportiert. Sie können eine gespeicherte Sitzung jederzeit wieder entfernen.",
            },
          ],
        },
        {
          id: "running",
          title: "Tests und Suiten ausführen",
          summary: "Tests in mehreren Browsern ausführen, mit Playwright oder im eigenen Grid.",
          blocks: [
            {
              type: "p",
              text: "Wählen Sie unter **Ausführen in Browsern** die Browser und den Ausführungsort: Playwright oder eines Ihrer verbundenen Selenium Grids. Fassen Sie Tests in Suiten zusammen, um sie gemeinsam auszuführen.",
            },
            {
              type: "p",
              text: "Jeder Lauf zeigt alle Schritte mit ihren Versuchen und welcher Locator das Element gefunden hat. Ein Lauf ist **strikt bestanden**, wenn jeder Schritt ohne Heilung bestanden hat.",
            },
          ],
        },
        {
          id: "self-healing",
          title: "Selbstheilende Locator",
          summary: "Wie M10 Tests funktionsfähig hält, wenn sich die Seite ändert.",
          blocks: [
            {
              type: "p",
              text: "Passt der primäre Locator nicht mehr, probiert M10 die Reserve-Locator. Ist Ähnlichkeitsheilung erlaubt, kann M10 das Element auch über seine Ähnlichkeit zur Aufnahme finden.",
            },
            {
              type: "p",
              text: "Ein geheilter Schritt zeigt auf der Laufseite einen Reparaturvorschlag. **Annehmen** macht den neuen Locator primär und behält die alten als Reserve; **Ablehnen** lässt den Test unverändert.",
            },
            {
              type: "p",
              text: "Passen Sie dies in den Heilungseinstellungen an: **Ähnlichkeitsheilung erlauben**, Mindestwert, Mindestabstand zum Zweitbesten, **Wiederholungen (Instabilitätserkennung)** und zusätzliche Test-ID-Attribute. Die Selektor-Gesundheit zeigt Erfolgsquote, strikte Erfolgsquote, Instabilitätsquote und die am häufigsten reparierten Schritte.",
            },
          ],
        },
        {
          id: "extension-export",
          title: "Browser-Erweiterung und Export",
          summary: "Im eigenen Browser aufnehmen und Tests weiterverwenden.",
          blocks: [
            {
              type: "steps",
              items: [
                "Installieren Sie die M10-Browser-Erweiterung.",
                "Öffnen Sie im Test-Recorder das Panel **Browser-Erweiterung** und kopieren Sie Service-URL und Zugriffstoken.",
                "Fügen Sie beides in die Verbindungseinstellungen der Erweiterung ein.",
              ],
            },
            {
              type: "note",
              tone: "warn",
              text: "Das Zugriffstoken läuft zusammen mit Ihrer M10-Sitzung ab. Verbindet sich die Erweiterung nicht mehr, kopieren Sie ein neues Token.",
            },
            {
              type: "p",
              text: "Über den Export laden Sie einen Test als Code herunter: Playwright (TypeScript), Selenium (JavaScript), Python, Java, C# oder Ruby.",
            },
          ],
        },
        {
          id: "selenium-grid",
          title: "Selenium Grid",
          summary: "Eigene Selenium Grids verbinden und verwalten.",
          blocks: [
            {
              type: "steps",
              items: [
                "Öffnen Sie **Automatisiertes Testen** → **Selenium Grid**.",
                "Klicken Sie auf **Grid verbinden** und geben Sie die Daten ein.",
                "Nach der Verbindung kann das Grid beim Ausführen von Tests und Suiten gewählt werden.",
              ],
            },
            {
              type: "p",
              text: "Für jedes Grid sehen Sie Knoten und laufende Sitzungen. Mit **Leeren** nimmt ein Knoten keine neuen Sitzungen mehr an, mit **Beenden** stoppen Sie eine laufende Sitzung.",
            },
          ],
        },
      ],
    },
    {
      title: "KI-Tests",
      sections: [
        {
          id: "mytester",
          title: "MyTester",
          summary: "Projekte, Anforderungsdokumente und KI-Testläufe.",
          blocks: [
            {
              type: "steps",
              items: [
                "Öffnen Sie **MyTester** und wählen Sie **Projekt erstellen**. Der Slug darf Buchstaben, Ziffern und Bindestriche enthalten.",
                "Mit **Projektdokument hochladen** fügen Sie Anforderungs- oder Designdokumente hinzu, die die Anwendung beschreiben.",
                "Geben Sie unter **Test ausführen** die **Anwendungs-URL** und einen **Test-Prompt** ein, der beschreibt, was geprüft werden soll.",
                "Hängen Sie optional einen Referenz-Screenshot (PNG oder JPEG) an und klicken Sie auf **Test starten**.",
              ],
            },
            {
              type: "p",
              text: "Läufe erscheinen mit ihrem Status unter **Testläufe** und aktualisieren sich automatisch. Ist ein Lauf abgeschlossen, öffnen Sie seinen Bericht aus der Liste.",
            },
            {
              type: "note",
              tone: "info",
              text: "Berichtslinks sind sicher und zeitlich begrenzt. Funktioniert ein Link nicht mehr, öffnen Sie den Bericht erneut aus der Laufliste.",
            },
          ],
        },
      ],
    },
    {
      title: "Verwaltung",
      sections: [
        {
          id: "users",
          title: "Benutzer verwalten",
          summary: "Personen einladen, Rollen vergeben und Zugriff steuern.",
          blocks: [
            {
              type: "p",
              text: "Admins laden Personen über die **Benutzerverwaltung** ein und wählen ihre Rolle. Eingeladene Personen erscheinen als ausstehende Einladung, bis sie ein Passwort festlegen.",
            },
            {
              type: "p",
              text: "Sie können die Rolle eines Benutzers jederzeit ändern oder ihn deaktivieren. Ihre eigene Rolle und Ihren eigenen Status können Sie nicht ändern.",
            },
          ],
        },
        {
          id: "licenses",
          title: "Lizenzen und Logs",
          summary: "Plätze, Pläne und der Testverlauf Ihres Teams.",
          blocks: [
            {
              type: "p",
              text: "**Lizenzen** zeigt die Lizenzen und Plätze Ihres Workspaces. Admins können dort einen Plan anfragen.",
            },
            {
              type: "p",
              text: "**Logs & Berichte** hat drei Tabs: Aktivitätsprotokoll, Analyse und Berichte.",
            },
          ],
        },
        {
          id: "settings",
          title: "Systemeinstellungen",
          summary: "Workspace-Konfiguration und Passwortrichtlinie.",
          blocks: [
            {
              type: "p",
              text: "**Systemeinstellungen** ist in Allgemein, Sicherheit, API und Systemzustand gegliedert. Unter Sicherheit legen Sie die Passwortrichtlinie fest, zum Beispiel Groß- und Kleinbuchstaben, Ziffern und Sonderzeichen.",
            },
          ],
        },
      ],
    },
    {
      title: "Hilfe",
      sections: [
        {
          id: "troubleshooting",
          title: "Fehlerbehebung",
          summary: "Antworten auf häufige Probleme.",
          blocks: [
            {
              type: "table",
              head: ["Problem", "Lösung"],
              rows: [
                ["Ich sehe Ergebnisse, kann aber keine Tests starten.", "Ihre Rolle ist **Standardbenutzer**. Bitten Sie einen Admin um die Rolle Testingenieur oder Entwickler."],
                ["Die Browser-Erweiterung verbindet sich nicht mehr.", "Ihr Zugriffstoken ist mit der Sitzung abgelaufen. Kopieren Sie ein neues im Panel **Browser-Erweiterung**."],
                ["Ein Berichtslink öffnet sich nicht.", "Berichtslinks sind zeitlich begrenzt. Öffnen Sie den Bericht erneut aus der Laufliste."],
                ["Ein visueller Test scheitert an winzigen Änderungen.", "Erhöhen Sie die **Erlaubte Abweichung (%)** leicht oder übernehmen Sie den neuen Screenshot als Referenz."],
              ],
            },
          ],
        },
      ],
    },
  ],
};

export const docsTranslations: Record<Lang, DocsCopy> = { en, tr, de };
