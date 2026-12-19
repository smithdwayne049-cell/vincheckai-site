// Specifications come from the public NHTSA decoder. The short model description
// is the app's free one (analyze-vin): the VIN goes to the Vin AI server for it.
const SERVER = 'https://zxvqaffpllijdqmiynei.supabase.co';
const PUBLIC_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp4dnFhZmZwbGxpamRxbWl5bmVpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU0MDQ4OTUsImV4cCI6MjA5MDk4MDg5NX0.VwMlO1kw51hiOingDb_q9Y43iCOlW-Gyqvgyg_Ep4nw';
const PAGE_LANG = document.documentElement.lang.slice(0, 2);
const ABOUT = {"en":"About this model (AI)","ru":"Об этой модели (ИИ)","de":"Über dieses Modell (KI)","es":"Sobre este modelo (IA)","fr":"À propos de ce modèle (IA)","it":"Informazioni sul modello (IA)","pt":"Sobre este modelo (IA)","tr":"Bu model hakkında (yapay zekâ)","ko":"이 모델 소개 (AI)","zh":"车型简介（AI）"};
const WRITING = {"en":"Writing a short description…","ru":"Пишем короткое описание…","de":"Kurzbeschreibung wird erstellt…","es":"Escribiendo una breve descripción…","fr":"Rédaction d’une courte description…","it":"Scrivo una breve descrizione…","pt":"Escrevendo uma breve descrição…","tr":"Kısa açıklama yazılıyor…","ko":"간단한 설명을 작성 중…","zh":"正在生成简介…"};
const REPORT_WORDS = {"en":{"verdict":"Verdict","reliability":"Reliability","ownership_cost":"Ownership Cost","risk":"Risk","advice":"Purchase Advice","should_visit":"Should You Even Visit This Car?","red_flags":"Red Flags","weak_points":"Weak Points","what_to_check":"What To Check","negotiation_tips":"Negotiation Leverage","questions_to_ask":"Questions To Ask Seller","best_for":"Best For","inspection":"Inspection Priority Score","title":"Final Verdict","buy":"Full report · $4.99","note":"One-time card payment. The report stays open for 5 days.","email":"Your email","send":"Send code","code":"Code from the email","go":"Continue","intro":"Enter your email: we send a code, no password needed.","paying":"Taking you to payment…","wait":"Preparing your report: this can take up to a minute…","err":"Something went wrong. Please try again.","bad":"Wrong or expired code.","full":"Full report"},"ru":{"verdict":"Вердикт","reliability":"Надёжность","ownership_cost":"Стоимость владения","risk":"Риск","advice":"Совет по покупке","should_visit":"Стоит ли вообще смотреть эту машину?","red_flags":"Тревожные признаки","weak_points":"Слабые места","what_to_check":"Что проверить","negotiation_tips":"Аргументы для торга","questions_to_ask":"Вопросы продавцу","best_for":"Подходит для","inspection":"Приоритет осмотра","title":"Итоговый вердикт","buy":"Полный отчёт · $4.99","note":"Разовая оплата картой. Отчёт открыт 5 дней.","email":"Ваш email","send":"Отправить код","code":"Код из письма","go":"Продолжить","intro":"Введите email: мы пришлём код, пароль не нужен.","paying":"Переходим к оплате…","wait":"Готовим отчёт: это может занять до минуты…","err":"Что-то пошло не так. Попробуйте ещё раз.","bad":"Неверный или просроченный код.","full":"Полный отчёт"},"de":{"verdict":"Urteil","reliability":"Zuverlässigkeit","ownership_cost":"Unterhaltskosten","risk":"Risiko","advice":"Kaufempfehlung","should_visit":"Lohnt sich überhaupt eine Besichtigung?","red_flags":"Warnsignale","weak_points":"Schwachstellen","what_to_check":"Was zu prüfen ist","negotiation_tips":"Verhandlungsargumente","questions_to_ask":"Fragen an den Verkäufer","best_for":"Geeignet für","inspection":"Inspektionspriorität","title":"Endgültiges Urteil","buy":"Vollständiger Bericht · 4,99 $","note":"Einmalige Kartenzahlung. Der Bericht bleibt 5 Tage geöffnet.","email":"Ihre E-Mail","send":"Code senden","code":"Code aus der E-Mail","go":"Weiter","intro":"E-Mail eingeben: Wir senden einen Code, kein Passwort nötig.","paying":"Weiter zur Zahlung…","wait":"Bericht wird erstellt: das kann bis zu einer Minute dauern…","err":"Etwas ist schiefgelaufen. Bitte erneut versuchen.","bad":"Falscher oder abgelaufener Code.","full":"Vollständiger Bericht"},"es":{"verdict":"Veredicto","reliability":"Fiabilidad","ownership_cost":"Coste de propiedad","risk":"Riesgo","advice":"Consejo de compra","should_visit":"¿Merece la pena visitar este coche?","red_flags":"Señales de alerta","weak_points":"Puntos débiles","what_to_check":"Qué revisar","negotiation_tips":"Argumentos de negociación","questions_to_ask":"Preguntas para el vendedor","best_for":"Ideal para","inspection":"Prioridad de inspección","title":"Veredicto final","buy":"Informe completo · $4.99","note":"Pago único con tarjeta. El informe queda abierto 5 días.","email":"Tu correo","send":"Enviar código","code":"Código del correo","go":"Continuar","intro":"Escribe tu correo: te enviamos un código, sin contraseña.","paying":"Te llevamos al pago…","wait":"Preparando tu informe: puede tardar hasta un minuto…","err":"Algo salió mal. Inténtalo de nuevo.","bad":"Código incorrecto o caducado.","full":"Informe completo"},"fr":{"verdict":"Verdict","reliability":"Fiabilité","ownership_cost":"Coût de possession","risk":"Risque","advice":"Conseil d'achat","should_visit":"Vaut-il la peine d'aller voir cette voiture ?","red_flags":"Signaux d'alerte","weak_points":"Points faibles","what_to_check":"À vérifier","negotiation_tips":"Arguments de négociation","questions_to_ask":"Questions au vendeur","best_for":"Idéal pour","inspection":"Priorité d'inspection","title":"Verdict final","buy":"Rapport complet · 4,99 $","note":"Paiement unique par carte. Le rapport reste ouvert 5 jours.","email":"Votre e-mail","send":"Envoyer le code","code":"Code reçu par e-mail","go":"Continuer","intro":"Saisissez votre e-mail : nous envoyons un code, sans mot de passe.","paying":"Redirection vers le paiement…","wait":"Préparation du rapport : cela peut prendre jusqu’à une minute…","err":"Une erreur est survenue. Réessayez.","bad":"Code incorrect ou expiré.","full":"Rapport complet"},"it":{"verdict":"Verdetto","reliability":"Affidabilità","ownership_cost":"Costo di possesso","risk":"Rischio","advice":"Consiglio d'acquisto","should_visit":"Vale la pena andare a vedere questa auto?","red_flags":"Segnali d'allarme","weak_points":"Punti deboli","what_to_check":"Cosa controllare","negotiation_tips":"Argomenti per la trattativa","questions_to_ask":"Domande da fare al venditore","best_for":"Ideale per","inspection":"Priorità di ispezione","title":"Verdetto finale","buy":"Rapporto completo · $4,99","note":"Pagamento unico con carta. Il rapporto resta aperto 5 giorni.","email":"La tua e-mail","send":"Invia codice","code":"Codice dall’e-mail","go":"Continua","intro":"Inserisci la tua e-mail: ti inviamo un codice, nessuna password.","paying":"Ti portiamo al pagamento…","wait":"Preparo il rapporto: può volerci fino a un minuto…","err":"Qualcosa è andato storto. Riprova.","bad":"Codice errato o scaduto.","full":"Rapporto completo"},"pt":{"verdict":"Veredito","reliability":"Fiabilidade","ownership_cost":"Custo de posse","risk":"Risco","advice":"Conselho de compra","should_visit":"Vale a pena sequer visitar este carro?","red_flags":"Sinais de alerta","weak_points":"Pontos fracos","what_to_check":"O que verificar","negotiation_tips":"Argumentos de negociação","questions_to_ask":"Perguntas para o vendedor","best_for":"Ideal para","inspection":"Prioridade de inspeção","title":"Veredito final","buy":"Relatório completo · US$ 4,99","note":"Pagamento único com cartão. O relatório fica aberto por 5 dias.","email":"Seu e-mail","send":"Enviar código","code":"Código do e-mail","go":"Continuar","intro":"Digite seu e-mail: enviamos um código, sem senha.","paying":"Levando você ao pagamento…","wait":"Preparando o relatório: pode levar até um minuto…","err":"Algo deu errado. Tente novamente.","bad":"Código incorreto ou expirado.","full":"Relatório completo"},"tr":{"verdict":"Karar","reliability":"Güvenilirlik","ownership_cost":"Sahiplik Maliyeti","risk":"Risk","advice":"Satın Alma Tavsiyesi","should_visit":"Bu Arabayı Görmeye Değer mi?","red_flags":"Kırmızı Bayraklar","weak_points":"Zayıf Noktalar","what_to_check":"Neler Kontrol Edilmeli","negotiation_tips":"Pazarlık Avantajları","questions_to_ask":"Satıcıya Sorulacak Sorular","best_for":"En Uygun Olduğu","inspection":"Muayene Öncelik Puanı","title":"Nihai Karar","buy":"Tam rapor · 4,99 $","note":"Tek seferlik kartla ödeme. Rapor 5 gün açık kalır.","email":"E-postanız","send":"Kod gönder","code":"E-postadaki kod","go":"Devam","intro":"E-postanızı girin: size bir kod göndeririz, şifre gerekmez.","paying":"Ödemeye yönlendiriliyorsunuz…","wait":"Rapor hazırlanıyor: bir dakikaya kadar sürebilir…","err":"Bir şeyler ters gitti. Lütfen tekrar deneyin.","bad":"Kod yanlış veya süresi dolmuş.","full":"Tam rapor"},"ko":{"verdict":"결론","reliability":"신뢰성","ownership_cost":"유지 비용","risk":"위험도","advice":"구매 조언","should_visit":"이 차를 보러 갈 가치가 있을까요?","red_flags":"위험 신호","weak_points":"약점","what_to_check":"확인해야 할 사항","negotiation_tips":"협상 카드","questions_to_ask":"판매자에게 물어볼 질문","best_for":"이런 분께 적합","inspection":"점검 우선순위 점수","title":"최종 결론","buy":"전체 리포트 · $4.99","note":"카드 1회 결제. 리포트는 5일 동안 열람할 수 있습니다.","email":"이메일","send":"코드 보내기","code":"이메일로 받은 코드","go":"계속","intro":"이메일을 입력하세요. 코드를 보내 드립니다. 비밀번호는 필요 없습니다.","paying":"결제 페이지로 이동 중…","wait":"리포트를 준비하는 중입니다. 최대 1분 정도 걸릴 수 있습니다…","err":"문제가 발생했습니다. 다시 시도해 주세요.","bad":"코드가 잘못되었거나 만료되었습니다.","full":"전체 리포트"},"zh":{"verdict":"结论","reliability":"可靠性","ownership_cost":"持有成本","risk":"风险","advice":"购买建议","should_visit":"这辆车是否值得实地查看？","red_flags":"风险提示","weak_points":"薄弱环节","what_to_check":"需要检查的项目","negotiation_tips":"议价筹码","questions_to_ask":"向卖家提问的问题","best_for":"适合人群","inspection":"检测优先级评分","title":"最终结论","buy":"完整报告 · $4.99","note":"一次性刷卡付款，报告可查看5天。","email":"您的邮箱","send":"发送验证码","code":"邮件中的验证码","go":"继续","intro":"请输入邮箱：我们会发送验证码，无需密码。","paying":"正在跳转到付款页面…","wait":"正在生成报告：最多需要一分钟…","err":"出错了，请重试。","bad":"验证码错误或已过期。","full":"完整报告"}};
// Translations and matching rules of the app (lib/utils/vehicle_value_labels.dart).
const VEHICLE_WORDS = {"en":{"veh_fuel_gasoline":"Gasoline","veh_fuel_diesel":"Diesel","veh_fuel_electric":"Electric","veh_fuel_hybrid":"Hybrid","veh_fuel_plugin_hybrid":"Plug-in hybrid","veh_fuel_flex":"Flex fuel (gasoline/E85)","veh_fuel_cng":"Natural gas (CNG)","veh_fuel_lpg":"LPG (propane)","veh_fuel_hydrogen":"Hydrogen","veh_fuel_ethanol":"Ethanol (E85)","veh_transmission_automatic":"Automatic","veh_transmission_manual":"Manual","veh_transmission_cvt":"CVT (variator)","veh_transmission_dct":"Dual-clutch (DCT)","veh_transmission_amt":"Automated manual (AMT)","veh_drive_awd":"All-wheel drive (AWD)","veh_drive_4wd":"Four-wheel drive (4WD)","veh_drive_fwd":"Front-wheel drive","veh_drive_rwd":"Rear-wheel drive","veh_drive_2wd":"Two-wheel drive (4x2)","veh_body_suv":"SUV","veh_body_crossover":"Crossover","veh_body_minivan":"Minivan","veh_body_pickup":"Pickup","veh_body_convertible":"Convertible","veh_body_roadster":"Roadster","veh_body_coupe":"Coupe","veh_body_hatchback":"Hatchback","veh_body_wagon":"Wagon","veh_body_sedan":"Sedan","veh_body_limousine":"Limousine","veh_body_motorcycle":"Motorcycle","veh_body_bus":"Bus","veh_body_van":"Van","veh_body_truck":"Truck","veh_country_us":"United States","veh_country_mexico":"Mexico","veh_country_canada":"Canada","veh_country_japan":"Japan","veh_country_germany":"Germany","veh_country_south_korea":"South Korea","veh_country_china":"China","veh_country_uk":"United Kingdom","veh_country_france":"France","veh_country_italy":"Italy","veh_country_spain":"Spain","veh_country_sweden":"Sweden","veh_country_belgium":"Belgium","veh_country_netherlands":"Netherlands","veh_country_czechia":"Czech Republic","veh_country_slovakia":"Slovakia","veh_country_hungary":"Hungary","veh_country_poland":"Poland","veh_country_austria":"Austria","veh_country_turkey":"Türkiye","veh_country_india":"India","veh_country_brazil":"Brazil","veh_country_argentina":"Argentina","veh_country_south_africa":"South Africa","veh_country_thailand":"Thailand","veh_country_russia":"Russia","veh_country_romania":"Romania","veh_country_portugal":"Portugal","veh_country_slovenia":"Slovenia","veh_country_finland":"Finland","veh_country_australia":"Australia","veh_country_taiwan":"Taiwan","veh_country_indonesia":"Indonesia","veh_country_malaysia":"Malaysia","veh_country_vietnam":"Vietnam","veh_country_uzbekistan":"Uzbekistan","veh_country_iran":"Iran","veh_country_serbia":"Serbia","veh_country_morocco":"Morocco","veh_country_egypt":"Egypt"},"ru":{"veh_fuel_gasoline":"Бензин","veh_fuel_diesel":"Дизель","veh_fuel_electric":"Электро","veh_fuel_hybrid":"Гибрид","veh_fuel_plugin_hybrid":"Подключаемый гибрид","veh_fuel_flex":"Гибкое топливо (бензин/E85)","veh_fuel_cng":"Природный газ (CNG)","veh_fuel_lpg":"Пропан (LPG)","veh_fuel_hydrogen":"Водород","veh_fuel_ethanol":"Этанол (E85)","veh_transmission_automatic":"Автомат","veh_transmission_manual":"Механика","veh_transmission_cvt":"Вариатор (CVT)","veh_transmission_dct":"Робот с двумя сцеплениями (DCT)","veh_transmission_amt":"Робот (AMT)","veh_drive_awd":"Полный привод (AWD)","veh_drive_4wd":"Полный привод (4WD)","veh_drive_fwd":"Передний привод","veh_drive_rwd":"Задний привод","veh_drive_2wd":"Неполный привод (4x2)","veh_body_suv":"Внедорожник (SUV)","veh_body_crossover":"Кроссовер","veh_body_minivan":"Минивэн","veh_body_pickup":"Пикап","veh_body_convertible":"Кабриолет","veh_body_roadster":"Родстер","veh_body_coupe":"Купе","veh_body_hatchback":"Хэтчбек","veh_body_wagon":"Универсал","veh_body_sedan":"Седан","veh_body_limousine":"Лимузин","veh_body_motorcycle":"Мотоцикл","veh_body_bus":"Автобус","veh_body_van":"Фургон","veh_body_truck":"Грузовик","veh_country_us":"США","veh_country_mexico":"Мексика","veh_country_canada":"Канада","veh_country_japan":"Япония","veh_country_germany":"Германия","veh_country_south_korea":"Южная Корея","veh_country_china":"Китай","veh_country_uk":"Великобритания","veh_country_france":"Франция","veh_country_italy":"Италия","veh_country_spain":"Испания","veh_country_sweden":"Швеция","veh_country_belgium":"Бельгия","veh_country_netherlands":"Нидерланды","veh_country_czechia":"Чехия","veh_country_slovakia":"Словакия","veh_country_hungary":"Венгрия","veh_country_poland":"Польша","veh_country_austria":"Австрия","veh_country_turkey":"Турция","veh_country_india":"Индия","veh_country_brazil":"Бразилия","veh_country_argentina":"Аргентина","veh_country_south_africa":"ЮАР","veh_country_thailand":"Таиланд","veh_country_russia":"Россия","veh_country_romania":"Румыния","veh_country_portugal":"Португалия","veh_country_slovenia":"Словения","veh_country_finland":"Финляндия","veh_country_australia":"Австралия","veh_country_taiwan":"Тайвань","veh_country_indonesia":"Индонезия","veh_country_malaysia":"Малайзия","veh_country_vietnam":"Вьетнам","veh_country_uzbekistan":"Узбекистан","veh_country_iran":"Иран","veh_country_serbia":"Сербия","veh_country_morocco":"Марокко","veh_country_egypt":"Египет"},"de":{"veh_fuel_gasoline":"Benzin","veh_fuel_diesel":"Diesel","veh_fuel_electric":"Elektro","veh_fuel_hybrid":"Hybrid","veh_fuel_plugin_hybrid":"Plug-in-Hybrid","veh_fuel_flex":"Flexfuel (Benzin/E85)","veh_fuel_cng":"Erdgas (CNG)","veh_fuel_lpg":"Autogas (LPG)","veh_fuel_hydrogen":"Wasserstoff","veh_fuel_ethanol":"Ethanol (E85)","veh_transmission_automatic":"Automatik","veh_transmission_manual":"Schaltgetriebe","veh_transmission_cvt":"CVT (stufenlos)","veh_transmission_dct":"Doppelkupplung (DCT)","veh_transmission_amt":"Automatisiertes Schaltgetriebe (AMT)","veh_drive_awd":"Allradantrieb (AWD)","veh_drive_4wd":"Allrad (4WD)","veh_drive_fwd":"Frontantrieb","veh_drive_rwd":"Hinterradantrieb","veh_drive_2wd":"Zweiradantrieb (4x2)","veh_body_suv":"SUV","veh_body_crossover":"Crossover","veh_body_minivan":"Van (Minivan)","veh_body_pickup":"Pick-up","veh_body_convertible":"Cabrio","veh_body_roadster":"Roadster","veh_body_coupe":"Coupé","veh_body_hatchback":"Schrägheck","veh_body_wagon":"Kombi","veh_body_sedan":"Limousine (Stufenheck)","veh_body_limousine":"Stretchlimousine","veh_body_motorcycle":"Motorrad","veh_body_bus":"Bus","veh_body_van":"Transporter","veh_body_truck":"Lkw","veh_country_us":"USA","veh_country_mexico":"Mexiko","veh_country_canada":"Kanada","veh_country_japan":"Japan","veh_country_germany":"Deutschland","veh_country_south_korea":"Südkorea","veh_country_china":"China","veh_country_uk":"Vereinigtes Königreich","veh_country_france":"Frankreich","veh_country_italy":"Italien","veh_country_spain":"Spanien","veh_country_sweden":"Schweden","veh_country_belgium":"Belgien","veh_country_netherlands":"Niederlande","veh_country_czechia":"Tschechien","veh_country_slovakia":"Slowakei","veh_country_hungary":"Ungarn","veh_country_poland":"Polen","veh_country_austria":"Österreich","veh_country_turkey":"Türkei","veh_country_india":"Indien","veh_country_brazil":"Brasilien","veh_country_argentina":"Argentinien","veh_country_south_africa":"Südafrika","veh_country_thailand":"Thailand","veh_country_russia":"Russland","veh_country_romania":"Rumänien","veh_country_portugal":"Portugal","veh_country_slovenia":"Slowenien","veh_country_finland":"Finnland","veh_country_australia":"Australien","veh_country_taiwan":"Taiwan","veh_country_indonesia":"Indonesien","veh_country_malaysia":"Malaysia","veh_country_vietnam":"Vietnam","veh_country_uzbekistan":"Usbekistan","veh_country_iran":"Iran","veh_country_serbia":"Serbien","veh_country_morocco":"Marokko","veh_country_egypt":"Ägypten"},"es":{"veh_fuel_gasoline":"Gasolina","veh_fuel_diesel":"Diésel","veh_fuel_electric":"Eléctrico","veh_fuel_hybrid":"Híbrido","veh_fuel_plugin_hybrid":"Híbrido enchufable","veh_fuel_flex":"Flex fuel (gasolina/E85)","veh_fuel_cng":"Gas natural (GNC)","veh_fuel_lpg":"GLP (propano)","veh_fuel_hydrogen":"Hidrógeno","veh_fuel_ethanol":"Etanol (E85)","veh_transmission_automatic":"Automática","veh_transmission_manual":"Manual","veh_transmission_cvt":"CVT (variador)","veh_transmission_dct":"Doble embrague (DCT)","veh_transmission_amt":"Manual automatizada (AMT)","veh_drive_awd":"Tracción total (AWD)","veh_drive_4wd":"Tracción 4x4 (4WD)","veh_drive_fwd":"Tracción delantera","veh_drive_rwd":"Tracción trasera","veh_drive_2wd":"Tracción 4x2","veh_body_suv":"SUV","veh_body_crossover":"Crossover","veh_body_minivan":"Monovolumen","veh_body_pickup":"Pickup","veh_body_convertible":"Descapotable","veh_body_roadster":"Roadster","veh_body_coupe":"Cupé","veh_body_hatchback":"Hatchback","veh_body_wagon":"Familiar","veh_body_sedan":"Sedán","veh_body_limousine":"Limusina","veh_body_motorcycle":"Motocicleta","veh_body_bus":"Autobús","veh_body_van":"Furgoneta","veh_body_truck":"Camión","veh_country_us":"Estados Unidos","veh_country_mexico":"México","veh_country_canada":"Canadá","veh_country_japan":"Japón","veh_country_germany":"Alemania","veh_country_south_korea":"Corea del Sur","veh_country_china":"China","veh_country_uk":"Reino Unido","veh_country_france":"Francia","veh_country_italy":"Italia","veh_country_spain":"España","veh_country_sweden":"Suecia","veh_country_belgium":"Bélgica","veh_country_netherlands":"Países Bajos","veh_country_czechia":"Chequia","veh_country_slovakia":"Eslovaquia","veh_country_hungary":"Hungría","veh_country_poland":"Polonia","veh_country_austria":"Austria","veh_country_turkey":"Turquía","veh_country_india":"India","veh_country_brazil":"Brasil","veh_country_argentina":"Argentina","veh_country_south_africa":"Sudáfrica","veh_country_thailand":"Tailandia","veh_country_russia":"Rusia","veh_country_romania":"Rumania","veh_country_portugal":"Portugal","veh_country_slovenia":"Eslovenia","veh_country_finland":"Finlandia","veh_country_australia":"Australia","veh_country_taiwan":"Taiwán","veh_country_indonesia":"Indonesia","veh_country_malaysia":"Malasia","veh_country_vietnam":"Vietnam","veh_country_uzbekistan":"Uzbekistán","veh_country_iran":"Irán","veh_country_serbia":"Serbia","veh_country_morocco":"Marruecos","veh_country_egypt":"Egipto"},"fr":{"veh_fuel_gasoline":"Essence","veh_fuel_diesel":"Diesel","veh_fuel_electric":"Électrique","veh_fuel_hybrid":"Hybride","veh_fuel_plugin_hybrid":"Hybride rechargeable","veh_fuel_flex":"Flex fuel (essence/E85)","veh_fuel_cng":"Gaz naturel (GNV)","veh_fuel_lpg":"GPL","veh_fuel_hydrogen":"Hydrogène","veh_fuel_ethanol":"Éthanol (E85)","veh_transmission_automatic":"Automatique","veh_transmission_manual":"Manuelle","veh_transmission_cvt":"CVT (variation continue)","veh_transmission_dct":"Double embrayage (DCT)","veh_transmission_amt":"Boîte robotisée (AMT)","veh_drive_awd":"Transmission intégrale (AWD)","veh_drive_4wd":"Quatre roues motrices (4WD)","veh_drive_fwd":"Traction avant","veh_drive_rwd":"Propulsion arrière","veh_drive_2wd":"Deux roues motrices (4x2)","veh_body_suv":"SUV","veh_body_crossover":"Crossover","veh_body_minivan":"Monospace","veh_body_pickup":"Pick-up","veh_body_convertible":"Cabriolet","veh_body_roadster":"Roadster","veh_body_coupe":"Coupé","veh_body_hatchback":"Berline compacte (hayon)","veh_body_wagon":"Break","veh_body_sedan":"Berline","veh_body_limousine":"Limousine","veh_body_motorcycle":"Moto","veh_body_bus":"Bus","veh_body_van":"Fourgon","veh_body_truck":"Camion","veh_country_us":"États-Unis","veh_country_mexico":"Mexique","veh_country_canada":"Canada","veh_country_japan":"Japon","veh_country_germany":"Allemagne","veh_country_south_korea":"Corée du Sud","veh_country_china":"Chine","veh_country_uk":"Royaume-Uni","veh_country_france":"France","veh_country_italy":"Italie","veh_country_spain":"Espagne","veh_country_sweden":"Suède","veh_country_belgium":"Belgique","veh_country_netherlands":"Pays-Bas","veh_country_czechia":"Tchéquie","veh_country_slovakia":"Slovaquie","veh_country_hungary":"Hongrie","veh_country_poland":"Pologne","veh_country_austria":"Autriche","veh_country_turkey":"Turquie","veh_country_india":"Inde","veh_country_brazil":"Brésil","veh_country_argentina":"Argentine","veh_country_south_africa":"Afrique du Sud","veh_country_thailand":"Thaïlande","veh_country_russia":"Russie","veh_country_romania":"Roumanie","veh_country_portugal":"Portugal","veh_country_slovenia":"Slovénie","veh_country_finland":"Finlande","veh_country_australia":"Australie","veh_country_taiwan":"Taïwan","veh_country_indonesia":"Indonésie","veh_country_malaysia":"Malaisie","veh_country_vietnam":"Viêt Nam","veh_country_uzbekistan":"Ouzbékistan","veh_country_iran":"Iran","veh_country_serbia":"Serbie","veh_country_morocco":"Maroc","veh_country_egypt":"Égypte"},"it":{"veh_fuel_gasoline":"Benzina","veh_fuel_diesel":"Diesel","veh_fuel_electric":"Elettrico","veh_fuel_hybrid":"Ibrido","veh_fuel_plugin_hybrid":"Ibrido plug-in","veh_fuel_flex":"Flex fuel (benzina/E85)","veh_fuel_cng":"Metano (CNG)","veh_fuel_lpg":"GPL","veh_fuel_hydrogen":"Idrogeno","veh_fuel_ethanol":"Etanolo (E85)","veh_transmission_automatic":"Automatico","veh_transmission_manual":"Manuale","veh_transmission_cvt":"CVT (variatore)","veh_transmission_dct":"Doppia frizione (DCT)","veh_transmission_amt":"Manuale robotizzato (AMT)","veh_drive_awd":"Trazione integrale (AWD)","veh_drive_4wd":"Trazione 4x4 (4WD)","veh_drive_fwd":"Trazione anteriore","veh_drive_rwd":"Trazione posteriore","veh_drive_2wd":"Trazione 4x2","veh_body_suv":"SUV","veh_body_crossover":"Crossover","veh_body_minivan":"Monovolume","veh_body_pickup":"Pick-up","veh_body_convertible":"Cabriolet","veh_body_roadster":"Roadster","veh_body_coupe":"Coupé","veh_body_hatchback":"Berlina a due volumi","veh_body_wagon":"Station wagon","veh_body_sedan":"Berlina","veh_body_limousine":"Limousine","veh_body_motorcycle":"Moto","veh_body_bus":"Autobus","veh_body_van":"Furgone","veh_body_truck":"Camion","veh_country_us":"Stati Uniti","veh_country_mexico":"Messico","veh_country_canada":"Canada","veh_country_japan":"Giappone","veh_country_germany":"Germania","veh_country_south_korea":"Corea del Sud","veh_country_china":"Cina","veh_country_uk":"Regno Unito","veh_country_france":"Francia","veh_country_italy":"Italia","veh_country_spain":"Spagna","veh_country_sweden":"Svezia","veh_country_belgium":"Belgio","veh_country_netherlands":"Paesi Bassi","veh_country_czechia":"Cechia","veh_country_slovakia":"Slovacchia","veh_country_hungary":"Ungheria","veh_country_poland":"Polonia","veh_country_austria":"Austria","veh_country_turkey":"Turchia","veh_country_india":"India","veh_country_brazil":"Brasile","veh_country_argentina":"Argentina","veh_country_south_africa":"Sudafrica","veh_country_thailand":"Thailandia","veh_country_russia":"Russia","veh_country_romania":"Romania","veh_country_portugal":"Portogallo","veh_country_slovenia":"Slovenia","veh_country_finland":"Finlandia","veh_country_australia":"Australia","veh_country_taiwan":"Taiwan","veh_country_indonesia":"Indonesia","veh_country_malaysia":"Malesia","veh_country_vietnam":"Vietnam","veh_country_uzbekistan":"Uzbekistan","veh_country_iran":"Iran","veh_country_serbia":"Serbia","veh_country_morocco":"Marocco","veh_country_egypt":"Egitto"},"pt":{"veh_fuel_gasoline":"Gasolina","veh_fuel_diesel":"Diesel","veh_fuel_electric":"Elétrico","veh_fuel_hybrid":"Híbrido","veh_fuel_plugin_hybrid":"Híbrido plug-in","veh_fuel_flex":"Flex (gasolina/E85)","veh_fuel_cng":"Gás natural (GNV)","veh_fuel_lpg":"GPL","veh_fuel_hydrogen":"Hidrogênio","veh_fuel_ethanol":"Etanol (E85)","veh_transmission_automatic":"Automática","veh_transmission_manual":"Manual","veh_transmission_cvt":"CVT (câmbio contínuo)","veh_transmission_dct":"Dupla embreagem (DCT)","veh_transmission_amt":"Manual automatizada (AMT)","veh_drive_awd":"Tração integral (AWD)","veh_drive_4wd":"Tração 4x4 (4WD)","veh_drive_fwd":"Tração dianteira","veh_drive_rwd":"Tração traseira","veh_drive_2wd":"Tração 4x2","veh_body_suv":"SUV","veh_body_crossover":"Crossover","veh_body_minivan":"Minivan","veh_body_pickup":"Picape","veh_body_convertible":"Conversível","veh_body_roadster":"Roadster","veh_body_coupe":"Cupê","veh_body_hatchback":"Hatch","veh_body_wagon":"Perua","veh_body_sedan":"Sedã","veh_body_limousine":"Limusine","veh_body_motorcycle":"Motocicleta","veh_body_bus":"Ônibus","veh_body_van":"Van","veh_body_truck":"Caminhão","veh_country_us":"Estados Unidos","veh_country_mexico":"México","veh_country_canada":"Canadá","veh_country_japan":"Japão","veh_country_germany":"Alemanha","veh_country_south_korea":"Coreia do Sul","veh_country_china":"China","veh_country_uk":"Reino Unido","veh_country_france":"França","veh_country_italy":"Itália","veh_country_spain":"Espanha","veh_country_sweden":"Suécia","veh_country_belgium":"Bélgica","veh_country_netherlands":"Países Baixos","veh_country_czechia":"Tchéquia","veh_country_slovakia":"Eslováquia","veh_country_hungary":"Hungria","veh_country_poland":"Polônia","veh_country_austria":"Áustria","veh_country_turkey":"Turquia","veh_country_india":"Índia","veh_country_brazil":"Brasil","veh_country_argentina":"Argentina","veh_country_south_africa":"África do Sul","veh_country_thailand":"Tailândia","veh_country_russia":"Rússia","veh_country_romania":"Romênia","veh_country_portugal":"Portugal","veh_country_slovenia":"Eslovênia","veh_country_finland":"Finlândia","veh_country_australia":"Austrália","veh_country_taiwan":"Taiwan","veh_country_indonesia":"Indonésia","veh_country_malaysia":"Malásia","veh_country_vietnam":"Vietnã","veh_country_uzbekistan":"Uzbequistão","veh_country_iran":"Irã","veh_country_serbia":"Sérvia","veh_country_morocco":"Marrocos","veh_country_egypt":"Egito"},"tr":{"veh_fuel_gasoline":"Benzin","veh_fuel_diesel":"Dizel","veh_fuel_electric":"Elektrik","veh_fuel_hybrid":"Hibrit","veh_fuel_plugin_hybrid":"Şarj edilebilir hibrit","veh_fuel_flex":"Esnek yakıt (benzin/E85)","veh_fuel_cng":"Doğal gaz (CNG)","veh_fuel_lpg":"LPG","veh_fuel_hydrogen":"Hidrojen","veh_fuel_ethanol":"Etanol (E85)","veh_transmission_automatic":"Otomatik","veh_transmission_manual":"Manuel","veh_transmission_cvt":"CVT (sürekli değişken)","veh_transmission_dct":"Çift kavrama (DCT)","veh_transmission_amt":"Otomatikleştirilmiş manuel (AMT)","veh_drive_awd":"Dört çeker (AWD)","veh_drive_4wd":"4x4 (4WD)","veh_drive_fwd":"Önden çekiş","veh_drive_rwd":"Arkadan itiş","veh_drive_2wd":"İki çeker (4x2)","veh_body_suv":"SUV","veh_body_crossover":"Crossover","veh_body_minivan":"Minivan","veh_body_pickup":"Pikap","veh_body_convertible":"Cabrio","veh_body_roadster":"Roadster","veh_body_coupe":"Coupe","veh_body_hatchback":"Hatchback","veh_body_wagon":"Station wagon","veh_body_sedan":"Sedan","veh_body_limousine":"Limuzin","veh_body_motorcycle":"Motosiklet","veh_body_bus":"Otobüs","veh_body_van":"Panelvan","veh_body_truck":"Kamyon","veh_country_us":"ABD","veh_country_mexico":"Meksika","veh_country_canada":"Kanada","veh_country_japan":"Japonya","veh_country_germany":"Almanya","veh_country_south_korea":"Güney Kore","veh_country_china":"Çin","veh_country_uk":"Birleşik Krallık","veh_country_france":"Fransa","veh_country_italy":"İtalya","veh_country_spain":"İspanya","veh_country_sweden":"İsveç","veh_country_belgium":"Belçika","veh_country_netherlands":"Hollanda","veh_country_czechia":"Çekya","veh_country_slovakia":"Slovakya","veh_country_hungary":"Macaristan","veh_country_poland":"Polonya","veh_country_austria":"Avusturya","veh_country_turkey":"Türkiye","veh_country_india":"Hindistan","veh_country_brazil":"Brezilya","veh_country_argentina":"Arjantin","veh_country_south_africa":"Güney Afrika","veh_country_thailand":"Tayland","veh_country_russia":"Rusya","veh_country_romania":"Romanya","veh_country_portugal":"Portekiz","veh_country_slovenia":"Slovenya","veh_country_finland":"Finlandiya","veh_country_australia":"Avustralya","veh_country_taiwan":"Tayvan","veh_country_indonesia":"Endonezya","veh_country_malaysia":"Malezya","veh_country_vietnam":"Vietnam","veh_country_uzbekistan":"Özbekistan","veh_country_iran":"İran","veh_country_serbia":"Sırbistan","veh_country_morocco":"Fas","veh_country_egypt":"Mısır"},"ko":{"veh_fuel_gasoline":"가솔린","veh_fuel_diesel":"디젤","veh_fuel_electric":"전기","veh_fuel_hybrid":"하이브리드","veh_fuel_plugin_hybrid":"플러그인 하이브리드","veh_fuel_flex":"플렉스 연료(가솔린/E85)","veh_fuel_cng":"천연가스(CNG)","veh_fuel_lpg":"LPG","veh_fuel_hydrogen":"수소","veh_fuel_ethanol":"에탄올(E85)","veh_transmission_automatic":"자동","veh_transmission_manual":"수동","veh_transmission_cvt":"무단변속기(CVT)","veh_transmission_dct":"듀얼 클러치(DCT)","veh_transmission_amt":"자동화 수동(AMT)","veh_drive_awd":"상시 사륜구동(AWD)","veh_drive_4wd":"사륜구동(4WD)","veh_drive_fwd":"전륜구동","veh_drive_rwd":"후륜구동","veh_drive_2wd":"이륜구동(4x2)","veh_body_suv":"SUV","veh_body_crossover":"크로스오버","veh_body_minivan":"미니밴","veh_body_pickup":"픽업트럭","veh_body_convertible":"컨버터블","veh_body_roadster":"로드스터","veh_body_coupe":"쿠페","veh_body_hatchback":"해치백","veh_body_wagon":"왜건","veh_body_sedan":"세단","veh_body_limousine":"리무진","veh_body_motorcycle":"오토바이","veh_body_bus":"버스","veh_body_van":"밴","veh_body_truck":"트럭","veh_country_us":"미국","veh_country_mexico":"멕시코","veh_country_canada":"캐나다","veh_country_japan":"일본","veh_country_germany":"독일","veh_country_south_korea":"대한민국","veh_country_china":"중국","veh_country_uk":"영국","veh_country_france":"프랑스","veh_country_italy":"이탈리아","veh_country_spain":"스페인","veh_country_sweden":"스웨덴","veh_country_belgium":"벨기에","veh_country_netherlands":"네덜란드","veh_country_czechia":"체코","veh_country_slovakia":"슬로바키아","veh_country_hungary":"헝가리","veh_country_poland":"폴란드","veh_country_austria":"오스트리아","veh_country_turkey":"튀르키예","veh_country_india":"인도","veh_country_brazil":"브라질","veh_country_argentina":"아르헨티나","veh_country_south_africa":"남아프리카 공화국","veh_country_thailand":"태국","veh_country_russia":"러시아","veh_country_romania":"루마니아","veh_country_portugal":"포르투갈","veh_country_slovenia":"슬로베니아","veh_country_finland":"핀란드","veh_country_australia":"호주","veh_country_taiwan":"대만","veh_country_indonesia":"인도네시아","veh_country_malaysia":"말레이시아","veh_country_vietnam":"베트남","veh_country_uzbekistan":"우즈베키스탄","veh_country_iran":"이란","veh_country_serbia":"세르비아","veh_country_morocco":"모로코","veh_country_egypt":"이집트"},"zh":{"veh_fuel_gasoline":"汽油","veh_fuel_diesel":"柴油","veh_fuel_electric":"纯电动","veh_fuel_hybrid":"混合动力","veh_fuel_plugin_hybrid":"插电式混合动力","veh_fuel_flex":"灵活燃料（汽油/E85）","veh_fuel_cng":"天然气（CNG）","veh_fuel_lpg":"液化石油气（LPG）","veh_fuel_hydrogen":"氢燃料","veh_fuel_ethanol":"乙醇（E85）","veh_transmission_automatic":"自动","veh_transmission_manual":"手动","veh_transmission_cvt":"无级变速（CVT）","veh_transmission_dct":"双离合（DCT）","veh_transmission_amt":"自动手动（AMT）","veh_drive_awd":"全轮驱动（AWD）","veh_drive_4wd":"四轮驱动（4WD）","veh_drive_fwd":"前轮驱动","veh_drive_rwd":"后轮驱动","veh_drive_2wd":"两轮驱动（4x2）","veh_body_suv":"SUV（运动型多用途车）","veh_body_crossover":"跨界车","veh_body_minivan":"MPV","veh_body_pickup":"皮卡","veh_body_convertible":"敞篷车","veh_body_roadster":"双座敞篷跑车","veh_body_coupe":"轿跑车","veh_body_hatchback":"两厢车","veh_body_wagon":"旅行车","veh_body_sedan":"轿车","veh_body_limousine":"豪华加长轿车","veh_body_motorcycle":"摩托车","veh_body_bus":"客车","veh_body_van":"厢式车","veh_body_truck":"卡车","veh_country_us":"美国","veh_country_mexico":"墨西哥","veh_country_canada":"加拿大","veh_country_japan":"日本","veh_country_germany":"德国","veh_country_south_korea":"韩国","veh_country_china":"中国","veh_country_uk":"英国","veh_country_france":"法国","veh_country_italy":"意大利","veh_country_spain":"西班牙","veh_country_sweden":"瑞典","veh_country_belgium":"比利时","veh_country_netherlands":"荷兰","veh_country_czechia":"捷克","veh_country_slovakia":"斯洛伐克","veh_country_hungary":"匈牙利","veh_country_poland":"波兰","veh_country_austria":"奥地利","veh_country_turkey":"土耳其","veh_country_india":"印度","veh_country_brazil":"巴西","veh_country_argentina":"阿根廷","veh_country_south_africa":"南非","veh_country_thailand":"泰国","veh_country_russia":"俄罗斯","veh_country_romania":"罗马尼亚","veh_country_portugal":"葡萄牙","veh_country_slovenia":"斯洛文尼亚","veh_country_finland":"芬兰","veh_country_australia":"澳大利亚","veh_country_taiwan":"台湾","veh_country_indonesia":"印度尼西亚","veh_country_malaysia":"马来西亚","veh_country_vietnam":"越南","veh_country_uzbekistan":"乌兹别克斯坦","veh_country_iran":"伊朗","veh_country_serbia":"塞尔维亚","veh_country_morocco":"摩洛哥","veh_country_egypt":"埃及"}};
const COUNTRIES = {"united states":"us","usa":"us","mexico":"mexico","canada":"canada","japan":"japan","germany":"germany","south korea":"south_korea","korea (south)":"south_korea","republic of korea":"south_korea","korea":"south_korea","china":"china","united kingdom":"uk","uk":"uk","england":"uk","france":"france","italy":"italy","spain":"spain","sweden":"sweden","belgium":"belgium","netherlands":"netherlands","czech republic":"czechia","czechia":"czechia","slovakia":"slovakia","hungary":"hungary","poland":"poland","austria":"austria","turkey":"turkey","türkiye":"turkey","turkiye":"turkey","india":"india","brazil":"brazil","argentina":"argentina","south africa":"south_africa","thailand":"thailand","russia":"russia","russian federation":"russia","romania":"romania","portugal":"portugal","slovenia":"slovenia","finland":"finland","australia":"australia","taiwan":"taiwan","indonesia":"indonesia","malaysia":"malaysia","vietnam":"vietnam","uzbekistan":"uzbekistan","iran":"iran","serbia":"serbia","morocco":"morocco","egypt":"egypt"};
const RULES = {
  fuel: [[/plug-in|phev/, 'plugin_hybrid'], [/hybrid/, 'hybrid'], [/flexible|ffv/, 'flex'], [/compressed natural|cng|natural gas/, 'cng'], [/lpg|propane|liquefied/, 'lpg'], [/hydrogen|fuel cell/, 'hydrogen'], [/ethanol|e85/, 'ethanol'], [/diesel/, 'diesel'], [/electric/, 'electric'], [/gasoline|petrol|^gas$/, 'gasoline']],
  transmission: [[/continuously|cvt/, 'cvt'], [/dual-clutch|dual clutch|dct/, 'dct'], [/automated manual|amt/, 'amt'], [/manual|standard/, 'manual'], [/automatic/, 'automatic']],
  drive: [[/all-wheel|all wheel|awd/, 'awd'], [/4wd|4-wheel|4x4|four/, '4wd'], [/front|fwd/, 'fwd'], [/rear|rwd/, 'rwd'], [/4x2|2wd/, '2wd']],
  body: [[/sport utility|suv/, 'suv'], [/crossover|cuv/, 'crossover'], [/minivan/, 'minivan'], [/pickup/, 'pickup'], [/convertible|cabriolet/, 'convertible'], [/roadster/, 'roadster'], [/coupe/, 'coupe'], [/hatchback|liftback|notchback/, 'hatchback'], [/wagon|estate/, 'wagon'], [/sedan|saloon/, 'sedan'], [/limousine/, 'limousine'], [/motorcycle/, 'motorcycle'], [/bus/, 'bus'], [/van/, 'van'], [/truck/, 'truck']],
};

// A value in the page's language; an unknown one is shown as it came.
function say(field, raw) {
  const value = raw.trim().toLowerCase();
  let id;
  if (field === 'country') id = COUNTRIES[value.replace(/\s*\([^)]*\)\s*$/, '')] || COUNTRIES[value];
  else id = RULES[field].find(([pattern]) => pattern.test(value))?.[1];
  const words = VEHICLE_WORDS[PAGE_LANG] || VEHICLE_WORDS.en;
  return (id && words[`veh_${field}_${id}`]) || raw;
}

async function post(path, body, token, timeout = 45000) {
  const response = await fetch(SERVER + path, {method: 'POST', signal: AbortSignal.timeout(timeout), credentials: 'omit',
    headers: {'Content-Type': 'application/json', apikey: PUBLIC_KEY, ...(token && {Authorization: 'Bearer ' + token})},
    body: JSON.stringify(body)});
  if (!response.ok) throw new Error('Server ' + response.status);
  return response.json();
}

// A guest session, as in the app: one per browser, the server limits it per day.
async function guestToken() {
  let session = null;
  try { session = JSON.parse(localStorage.getItem('vinai:guest')); } catch { /* Storage can be disabled. */ }
  if (session && session.expires_at * 1000 > Date.now() + 60000) return session.access_token;
  let fresh = null;
  if (session) fresh = await post('/auth/v1/token?grant_type=refresh_token', {refresh_token: session.refresh_token}).catch(() => null);
  fresh ||= await post('/auth/v1/signup', {});
  const {access_token, refresh_token, expires_at} = fresh;
  try { localStorage.setItem('vinai:guest', JSON.stringify({access_token, refresh_token, expires_at})); } catch { /* Optional. */ }
  return access_token;
}

const FACTS_WORDS = {"en":{"recalls":"Safety Recalls","none":"No U.S. safety recalls on record for this make, model and year.","park":"DO NOT DRIVE until repaired","ota":"Can be fixed by an over-the-air update","fix":"Fix:","compl":"Owner Complaints","intro":"What owners of this make, model and year reported to NHTSA most often:","cf":"{} complaints mention a crash, {} a fire.","tip":"Check these parts first at the viewing and ask the seller if they were ever repaired.","safety":"NHTSA crash-test rating","parts":{"engine":"Engine","engine_and_engine_cooling":"Engine & cooling","electrical_system":"Electrical system","power_train":"Transmission / drivetrain","air_bags":"Airbags","steering":"Steering","service_brakes":"Brakes","service_brakes_hydraulic":"Brakes","parking_brake":"Parking brake","suspension":"Suspension","fuel_system":"Fuel system","fuel_propulsion_system":"Fuel / propulsion system","structure":"Body / structure","seats":"Seats","seat_belts":"Seat belts","visibility":"Visibility (windows, wipers)","exterior_lighting":"Lights","vehicle_speed_control":"Speed control / throttle","forward_collision_avoidance":"Collision warning / auto-braking","lane_departure":"Lane assist","back_over_prevention":"Rear camera / sensors","wheels":"Wheels","tires":"Tires","latches_locks_linkages":"Locks & latches","electronic_stability_control":"Stability control (ESC)","hybrid_propulsion_system":"Hybrid system","equipment":"Equipment"}},"ru":{"recalls":"Отзывные кампании","none":"Для этой марки, модели и года в США нет отзывных кампаний.","park":"НЕ ЕЗДИТЬ до ремонта","ota":"Устраняется обновлением по воздуху","fix":"Решение:","compl":"Жалобы владельцев","intro":"О чём владельцы этой марки, модели и года чаще всего сообщали в NHTSA:","cf":"В {} жалобах упоминается авария, в {} — пожар.","tip":"На осмотре проверьте эти узлы в первую очередь и спросите продавца, ремонтировались ли они.","safety":"Краш-тест NHTSA","parts":{"engine":"Двигатель","engine_and_engine_cooling":"Двигатель и охлаждение","electrical_system":"Электрика","power_train":"Трансмиссия","air_bags":"Подушки безопасности","steering":"Рулевое управление","service_brakes":"Тормоза","service_brakes_hydraulic":"Тормоза","parking_brake":"Стояночный тормоз","suspension":"Подвеска","fuel_system":"Топливная система","fuel_propulsion_system":"Топливная система / привод","structure":"Кузов","seats":"Сиденья","seat_belts":"Ремни безопасности","visibility":"Обзор (стёкла, дворники)","exterior_lighting":"Освещение","vehicle_speed_control":"Управление скоростью","forward_collision_avoidance":"Система предотвращения столкновений","lane_departure":"Удержание в полосе","back_over_prevention":"Камера / датчики заднего хода","wheels":"Колёса","tires":"Шины","latches_locks_linkages":"Замки","electronic_stability_control":"Система стабилизации (ESC)","hybrid_propulsion_system":"Гибридная система","equipment":"Оборудование"}},"de":{"recalls":"Sicherheitsrückrufe","none":"Für diese Marke, dieses Modell und Baujahr sind keine US-Rückrufe verzeichnet.","park":"NICHT FAHREN bis zur Reparatur","ota":"Per Over-the-Air-Update behebbar","fix":"Behebung:","compl":"Besitzer-Beschwerden","intro":"Was Besitzer dieser Marke, dieses Modells und Baujahrs der NHTSA am häufigsten gemeldet haben:","cf":"{} Beschwerden erwähnen einen Unfall, {} einen Brand.","tip":"Prüfe diese Teile bei der Besichtigung zuerst und frag den Verkäufer, ob sie schon repariert wurden.","safety":"NHTSA-Crashtest","parts":{"engine":"Motor","engine_and_engine_cooling":"Motor & Kühlung","electrical_system":"Elektrik","power_train":"Getriebe / Antrieb","air_bags":"Airbags","steering":"Lenkung","service_brakes":"Bremsen","service_brakes_hydraulic":"Bremsen","parking_brake":"Feststellbremse","suspension":"Fahrwerk","fuel_system":"Kraftstoffsystem","fuel_propulsion_system":"Kraftstoff- / Antriebssystem","structure":"Karosserie","seats":"Sitze","seat_belts":"Sicherheitsgurte","visibility":"Sicht (Scheiben, Wischer)","exterior_lighting":"Beleuchtung","vehicle_speed_control":"Geschwindigkeitsregelung","forward_collision_avoidance":"Kollisionswarner / Notbremse","lane_departure":"Spurhalteassistent","back_over_prevention":"Rückfahrkamera / Sensoren","wheels":"Räder","tires":"Reifen","latches_locks_linkages":"Schlösser","electronic_stability_control":"Stabilitätskontrolle (ESP)","hybrid_propulsion_system":"Hybridsystem","equipment":"Ausstattung"}},"es":{"recalls":"Llamadas a revisión","none":"No hay llamadas a revisión en EE. UU. para esta marca, modelo y año.","park":"NO CONDUCIR hasta repararlo","ota":"Se corrige con una actualización remota","fix":"Solución:","compl":"Quejas de dueños","intro":"Lo que los dueños de esta marca, modelo y año reportaron con más frecuencia a la NHTSA:","cf":"{} quejas mencionan un choque y {} un incendio.","tip":"Revisa primero estas piezas en la visita y pregunta al vendedor si alguna vez se repararon.","safety":"Calificación de choque NHTSA","parts":{"engine":"Motor","engine_and_engine_cooling":"Motor y refrigeración","electrical_system":"Sistema eléctrico","power_train":"Transmisión","air_bags":"Airbags","steering":"Dirección","service_brakes":"Frenos","service_brakes_hydraulic":"Frenos","parking_brake":"Freno de mano","suspension":"Suspensión","fuel_system":"Sistema de combustible","fuel_propulsion_system":"Combustible / propulsión","structure":"Carrocería","seats":"Asientos","seat_belts":"Cinturones","visibility":"Visibilidad (cristales, limpiaparabrisas)","exterior_lighting":"Luces","vehicle_speed_control":"Control de velocidad","forward_collision_avoidance":"Prevención de colisiones","lane_departure":"Asistente de carril","back_over_prevention":"Cámara / sensores traseros","wheels":"Ruedas","tires":"Neumáticos","latches_locks_linkages":"Cerraduras","electronic_stability_control":"Control de estabilidad (ESC)","hybrid_propulsion_system":"Sistema híbrido","equipment":"Equipamiento"}},"fr":{"recalls":"Rappels de sécurité","none":"Aucun rappel aux États-Unis pour cette marque, ce modèle et cette année.","park":"NE PAS ROULER avant réparation","ota":"Corrigeable par mise à jour à distance","fix":"Solution :","compl":"Plaintes des propriétaires","intro":"Ce que les propriétaires de cette marque, ce modèle et cette année ont le plus signalé à la NHTSA :","cf":"{} plaintes mentionnent un accident, {} un incendie.","tip":"Vérifiez d'abord ces éléments lors de la visite et demandez au vendeur s'ils ont déjà été réparés.","safety":"Note crash-test NHTSA","parts":{"engine":"Moteur","engine_and_engine_cooling":"Moteur et refroidissement","electrical_system":"Système électrique","power_train":"Transmission","air_bags":"Airbags","steering":"Direction","service_brakes":"Freins","service_brakes_hydraulic":"Freins","parking_brake":"Frein de stationnement","suspension":"Suspension","fuel_system":"Circuit de carburant","fuel_propulsion_system":"Carburant / propulsion","structure":"Carrosserie","seats":"Sièges","seat_belts":"Ceintures","visibility":"Visibilité (vitres, essuie-glaces)","exterior_lighting":"Éclairage","vehicle_speed_control":"Régulation de vitesse","forward_collision_avoidance":"Anticollision / freinage auto","lane_departure":"Maintien de voie","back_over_prevention":"Caméra / capteurs de recul","wheels":"Roues","tires":"Pneus","latches_locks_linkages":"Serrures","electronic_stability_control":"Contrôle de stabilité (ESC)","hybrid_propulsion_system":"Système hybride","equipment":"Équipement"}},"it":{"recalls":"Richiami di sicurezza","none":"Nessun richiamo negli USA per questa marca, modello e anno.","park":"NON GUIDARE fino alla riparazione","ota":"Risolvibile con aggiornamento over-the-air","fix":"Soluzione:","compl":"Reclami dei proprietari","intro":"Cosa hanno segnalato più spesso alla NHTSA i proprietari di questa marca, modello e anno:","cf":"{} reclami citano un incidente, {} un incendio.","tip":"Controlla prima queste parti durante la visita e chiedi al venditore se sono mai state riparate.","safety":"Valutazione crash test NHTSA","parts":{"engine":"Motore","engine_and_engine_cooling":"Motore e raffreddamento","electrical_system":"Impianto elettrico","power_train":"Trasmissione","air_bags":"Airbag","steering":"Sterzo","service_brakes":"Freni","service_brakes_hydraulic":"Freni","parking_brake":"Freno di stazionamento","suspension":"Sospensioni","fuel_system":"Impianto carburante","fuel_propulsion_system":"Carburante / propulsione","structure":"Scocca","seats":"Sedili","seat_belts":"Cinture","visibility":"Visibilità (vetri, tergicristalli)","exterior_lighting":"Luci","vehicle_speed_control":"Controllo velocità","forward_collision_avoidance":"Anticollisione / frenata auto","lane_departure":"Mantenimento corsia","back_over_prevention":"Telecamera / sensori posteriori","wheels":"Ruote","tires":"Pneumatici","latches_locks_linkages":"Serrature","electronic_stability_control":"Controllo stabilità (ESC)","hybrid_propulsion_system":"Sistema ibrido","equipment":"Dotazioni"}},"pt":{"recalls":"Recalls de segurança","none":"Não há recalls nos EUA para esta marca, modelo e ano.","park":"NÃO CONDUZIR até reparar","ota":"Corrigível por atualização remota","fix":"Solução:","compl":"Queixas de donos","intro":"O que os donos desta marca, modelo e ano mais reportaram à NHTSA:","cf":"{} queixas referem um acidente, {} um incêndio.","tip":"Verifique primeiro estas peças na visita e pergunte ao vendedor se já foram reparadas.","safety":"Classificação de colisão NHTSA","parts":{"engine":"Motor","engine_and_engine_cooling":"Motor e arrefecimento","electrical_system":"Sistema elétrico","power_train":"Transmissão","air_bags":"Airbags","steering":"Direção","service_brakes":"Travões","service_brakes_hydraulic":"Travões","parking_brake":"Travão de mão","suspension":"Suspensão","fuel_system":"Sistema de combustível","fuel_propulsion_system":"Combustível / propulsão","structure":"Carroçaria","seats":"Bancos","seat_belts":"Cintos de segurança","visibility":"Visibilidade (vidros, escovas)","exterior_lighting":"Iluminação","vehicle_speed_control":"Controlo de velocidade","forward_collision_avoidance":"Prevenção de colisões","lane_departure":"Assistente de faixa","back_over_prevention":"Câmara / sensores traseiros","wheels":"Rodas","tires":"Pneus","latches_locks_linkages":"Fechaduras","electronic_stability_control":"Controlo de estabilidade (ESC)","hybrid_propulsion_system":"Sistema híbrido","equipment":"Equipamento"}},"tr":{"recalls":"Güvenlik geri çağırmaları","none":"Bu marka, model ve yıl için ABD'de kayıtlı geri çağırma yok.","park":"ONARILANA KADAR KULLANMAYIN","ota":"Uzaktan güncelleme ile giderilebilir","fix":"Çözüm:","compl":"Sahip şikâyetleri","intro":"Bu marka, model ve yılın sahiplerinin NHTSA'ya en sık bildirdikleri:","cf":"{} şikâyette kaza, {} şikâyette yangın geçiyor.","tip":"İncelemede önce bu parçaları kontrol edin ve satıcıya daha önce onarılıp onarılmadığını sorun.","safety":"NHTSA çarpışma testi puanı","parts":{"engine":"Motor","engine_and_engine_cooling":"Motor ve soğutma","electrical_system":"Elektrik sistemi","power_train":"Şanzıman / aktarma","air_bags":"Hava yastıkları","steering":"Direksiyon","service_brakes":"Frenler","service_brakes_hydraulic":"Frenler","parking_brake":"El freni","suspension":"Süspansiyon","fuel_system":"Yakıt sistemi","fuel_propulsion_system":"Yakıt / tahrik sistemi","structure":"Gövde","seats":"Koltuklar","seat_belts":"Emniyet kemerleri","visibility":"Görüş (camlar, silecekler)","exterior_lighting":"Aydınlatma","vehicle_speed_control":"Hız kontrolü","forward_collision_avoidance":"Çarpışma önleme","lane_departure":"Şerit takip","back_over_prevention":"Geri görüş kamerası / sensörler","wheels":"Jantlar","tires":"Lastikler","latches_locks_linkages":"Kilitler","electronic_stability_control":"Denge kontrolü (ESC)","hybrid_propulsion_system":"Hibrit sistem","equipment":"Donanım"}},"ko":{"recalls":"안전 리콜","none":"이 제조사, 모델, 연식에 대한 미국 리콜 기록이 없습니다.","park":"수리 전 운행 금지","ota":"무선 업데이트로 해결 가능","fix":"조치:","compl":"차주 신고","intro":"이 제조사·모델·연식 차주들이 NHTSA에 가장 많이 신고한 항목:","cf":"{}건은 사고, {}건은 화재를 언급합니다.","tip":"차량 확인 시 이 부위를 먼저 점검하고 수리 이력이 있는지 판매자에게 물어보세요.","safety":"NHTSA 충돌 안전 등급","parts":{"engine":"엔진","engine_and_engine_cooling":"엔진 및 냉각","electrical_system":"전기 장치","power_train":"변속기 / 구동계","air_bags":"에어백","steering":"조향 장치","service_brakes":"브레이크","service_brakes_hydraulic":"브레이크","parking_brake":"주차 브레이크","suspension":"서스펜션","fuel_system":"연료 계통","fuel_propulsion_system":"연료 / 추진 계통","structure":"차체","seats":"시트","seat_belts":"안전벨트","visibility":"시야(유리, 와이퍼)","exterior_lighting":"외부 조명","vehicle_speed_control":"속도 제어","forward_collision_avoidance":"전방 충돌 방지","lane_departure":"차선 이탈 방지","back_over_prevention":"후방 카메라 / 센서","wheels":"휠","tires":"타이어","latches_locks_linkages":"잠금 장치","electronic_stability_control":"차체 자세 제어(ESC)","hybrid_propulsion_system":"하이브리드 시스템","equipment":"장비"}},"zh":{"recalls":"安全召回","none":"该品牌、车型和年份在美国没有召回记录。","park":"修复前请勿驾驶","ota":"可通过远程（OTA）更新修复","fix":"解决方案：","compl":"车主投诉","intro":"该品牌、车型和年份的车主向 NHTSA 投诉最多的问题：","cf":"{} 条投诉提到碰撞，{} 条提到起火。","tip":"看车时先检查这些部件，并询问卖家是否修理过。","safety":"NHTSA 碰撞测试评级","parts":{"engine":"发动机","engine_and_engine_cooling":"发动机与冷却","electrical_system":"电气系统","power_train":"变速箱 / 传动系统","air_bags":"安全气囊","steering":"转向系统","service_brakes":"制动系统","service_brakes_hydraulic":"制动系统","parking_brake":"驻车制动","suspension":"悬架","fuel_system":"燃油系统","fuel_propulsion_system":"燃油 / 动力系统","structure":"车身结构","seats":"座椅","seat_belts":"安全带","visibility":"视野（玻璃、雨刮）","exterior_lighting":"外部灯光","vehicle_speed_control":"车速控制","forward_collision_avoidance":"前向碰撞预防","lane_departure":"车道偏离","back_over_prevention":"倒车影像 / 雷达","wheels":"车轮","tires":"轮胎","latches_locks_linkages":"门锁","electronic_stability_control":"车身稳定系统（ESC）","hybrid_propulsion_system":"混合动力系统","equipment":"设备"}}};
const STAR_WORDS = {"en":["Overall","Frontal crash","Side crash","Rollover"],"ru":["Общая","Лобовой удар","Боковой удар","Опрокидывание"],"de":["Gesamt","Frontalcrash","Seitencrash","Überschlag"],"es":["General","Impacto frontal","Impacto lateral","Vuelco"],"fr":["Global","Choc frontal","Choc latéral","Tonneau"],"it":["Complessivo","Urto frontale","Urto laterale","Ribaltamento"],"pt":["Geral","Colisão frontal","Colisão lateral","Capotamento"],"tr":["Genel","Önden çarpma","Yandan çarpma","Devrilme"],"ko":["종합","정면 충돌","측면 충돌","전복"],"zh":["总评","正面碰撞","侧面碰撞","翻滚"]};

// Government records for the paid report (NHTSA answers browsers directly).
const FW = FACTS_WORDS[PAGE_LANG] || FACTS_WORDS.en;
const SW = STAR_WORDS[PAGE_LANG] || STAR_WORDS.en;
const MERGED_PARTS = {'ENGINE AND ENGINE COOLING': 'ENGINE', 'FUEL/PROPULSION SYSTEM': 'FUEL SYSTEM'};
async function nhtsa(path, query, timeout = 20000) {
  const response = await fetch('https://api.nhtsa.gov' + path + (query ? '?' + new URLSearchParams(query) : ''),
    {signal: AbortSignal.timeout(timeout), credentials: 'omit', referrerPolicy: 'no-referrer'});
  if (!response.ok) throw new Error('NHTSA ' + response.status);
  return response.json();
}
const partName = name => FW.parts[name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')] || name.charAt(0) + name.slice(1).toLowerCase();

async function loadRecalls(car) {
  const data = await nhtsa('/recalls/recallsByVehicle', car);
  const list = (data.results || []).filter(r => r && typeof r.Summary === 'string' && r.Summary.trim()).map(r => ({
    campaign: String(r.NHTSACampaignNumber || '').toUpperCase(), component: r.Component || '', summary: r.Summary, remedy: r.Remedy || '',
    date: String(r.ReportReceivedDate || '').replace(/^(\d\d)\/(\d\d)\/(\d{4})$/, '$3-$2-$1'), parkIt: r.parkIt === true, ota: r.overTheAirUpdate === true}));
  list.sort((a, b) => (a.parkIt === b.parkIt ? 0 : a.parkIt ? -1 : 1) || b.date.localeCompare(a.date));
  // The texts in the page language (NHTSA is English only); the English stays when the translation is not available.
  if (PAGE_LANG !== 'en' && list.some(r => r.campaign)) {
    try {
      const token = await userToken();
      const answer = await post('/functions/v1/translate-recalls', {make: car.make, model: car.model, year: Number(car.modelYear), locale: PAGE_LANG}, token, 60000);
      for (const r of list) {
        const t = answer?.translations?.[r.campaign];
        if (t && typeof t.summary === 'string' && t.summary.trim()) { r.summary = t.summary; if (t.remedy) r.remedy = t.remedy; }
      }
    } catch { /* English stays. */ }
  }
  return list;
}
async function loadComplaints(car) {
  const data = await nhtsa('/complaints/complaintsByVehicle', car, 40000);
  const results = (data.results || []).filter(Boolean);
  const counts = {};
  let crashes = 0, fires = 0;
  for (const c of results) {
    if (c.crash === true) crashes++;
    if (c.fire === true) fires++;
    const parts = new Set(String(c.components || '').split(',').map(p => p.split(':')[0].trim().toUpperCase()).map(p => MERGED_PARTS[p] || p).filter(p => p && p !== 'UNKNOWN OR OTHER'));
    for (const p of parts) counts[p] = (counts[p] || 0) + 1;
  }
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
  return {total: results.length, crashes, fires, top};
}
async function loadSafety(car) {
  const list = await nhtsa(`/SafetyRatings/modelyear/${car.modelYear}/make/${encodeURIComponent(car.make)}/model/${encodeURIComponent(car.model)}`);
  const stars = v => { const n = parseInt(v, 10); return n >= 1 && n <= 5 ? n : null; };
  for (const variant of (list.Results || []).slice(0, 4)) {
    if (variant.VehicleId == null) continue;
    const detail = await nhtsa('/SafetyRatings/VehicleId/' + variant.VehicleId);
    const r = detail?.Results?.[0];
    if (!r) continue;
    const rating = [stars(r.OverallRating), stars(r.OverallFrontCrashRating), stars(r.OverallSideCrashRating), stars(r.RolloverRating)];
    if (rating.some(Boolean)) return rating;
  }
  return null;
}

// Appends the three government sections under the AI report. A failed lookup just leaves its section out.
async function addFacts(box, car) {
  const el = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  const wrap = el('div', '', 'paid-facts');
  box.append(wrap);
  const section = async (load, draw) => {
    try { const data = await load(car); if (data) wrap.append(draw(data)); } catch { /* Section left out. */ }
  };
  await Promise.all([
    section(loadSafety, rating => {
      const part = el('div');
      part.append(el('h3', FW.safety));
      const list = el('ul');
      rating.forEach((n, i) => { if (n) list.append(el('li', `${SW[i]}: ${'★'.repeat(n)}${'☆'.repeat(5 - n)}`)); });
      part.append(list);
      return part;
    }),
    section(loadRecalls, recalls => {
      const part = el('div');
      part.append(el('h3', FW.recalls));
      if (!recalls.length) { part.append(el('p', FW.none)); return part; }
      for (const r of recalls.slice(0, 12)) {
        const item = el('div', '', 'recall-item');
        item.append(el('strong', [r.campaign, partName(r.component || '')].filter(Boolean).join(' · ')));
        if (r.parkIt) item.append(el('p', FW.park, 'recall-park'));
        item.append(el('p', r.summary));
        if (r.remedy) item.append(el('p', `${FW.fix} ${r.remedy}`, 'micro'));
        part.append(item);
      }
      return part;
    }),
    section(loadComplaints, c => {
      const part = el('div');
      part.append(el('h3', FW.compl));
      if (!c.total) return part;
      part.append(el('p', FW.intro));
      const list = el('ul');
      for (const [name, count] of c.top) list.append(el('li', `${partName(name)} — ${count}`));
      part.append(list);
      if (c.crashes || c.fires) part.append(el('p', FW.cf.replace('{}', c.crashes).replace('{}', c.fires)));
      part.append(el('p', FW.tip, 'micro'));
      return part;
    }),
  ]);
}

// The buy button is only live while Dodo works in test mode on this computer. Set to true when Dodo is live.
const WEB_PAY_LIVE = false;
const WEB_PAY = WEB_PAY_LIVE || ['localhost', '127.0.0.1'].includes(location.hostname);

// Paid report: email-code sign-in, Dodo checkout (web-checkout), then the full report.
const RW = REPORT_WORDS[PAGE_LANG] || REPORT_WORDS.en;
const USER_KEY = 'vinai:user';
const SECTIONS = ['should_visit', 'reliability', 'ownership_cost', 'risk', 'advice', 'best_for'];
const LISTS = ['red_flags', 'weak_points', 'what_to_check', 'negotiation_tips', 'questions_to_ask'];
const readUser = () => { try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch { return null; } };
const saveUser = session => { try { localStorage.setItem(USER_KEY, JSON.stringify(session)); } catch { /* Optional. */ } };

// The signed-in token, refreshed when it is about to end; null when nobody is signed in.
async function userToken() {
  const session = readUser();
  if (!session) return null;
  if (session.expires_at * 1000 > Date.now() + 60000) return session.access_token;
  try {
    const fresh = await post('/auth/v1/token?grant_type=refresh_token', {refresh_token: session.refresh_token});
    saveUser({access_token: fresh.access_token, refresh_token: fresh.refresh_token, expires_at: fresh.expires_at});
    return fresh.access_token;
  } catch {
    try { localStorage.removeItem(USER_KEY); } catch { /* Optional. */ }
    return null;
  }
}

// The report once it is paid: the server answers premium only for a buyer of this VIN.
async function fetchReport(vin, token) {
  // Writing the full report from scratch can take over a minute.
  const data = await post('/functions/v1/analyze-vin', {vin, locale: PAGE_LANG, gated: true}, token, 170000);
  return data?.meta?.premium && data.ai?.verdict ? data.ai : null;
}

function renderReport(box, ai, car) {
  const make = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  const usable = value => typeof value === 'string' && value.trim() && value.trim() !== 'Data Not Available';
  const report = make('div', '', 'paid-report');
  report.append(make('h2', RW.title));
  if (usable(ai.verdict)) report.append(make('p', ai.verdict, 'paid-verdict'));
  if (typeof ai.inspection_score === 'number') report.append(make('p', `${RW.inspection}: ${ai.inspection_score}/100`, 'paid-score'));
  for (const key of LISTS.slice(0, 1)) {
    if (Array.isArray(ai[key]) && ai[key].length) {
      report.append(make('h3', RW[key]));
      const list = make('ul');
      for (const item of ai[key]) list.append(make('li', String(item)));
      report.append(list);
    }
  }
  for (const key of SECTIONS) if (usable(ai[key])) report.append(make('h3', RW[key]), make('p', ai[key]));
  for (const key of LISTS.slice(1)) {
    if (!Array.isArray(ai[key]) || !ai[key].length) continue;
    report.append(make('h3', RW[key]));
    const list = make('ul');
    for (const item of ai[key]) list.append(make('li', String(item)));
    report.append(list);
  }
  box.replaceChildren(report);
  if (car) addFacts(box, car);
}

// The offer under the free description: sign in, pay, then the report replaces it.
async function offer(box, vin, returning, car) {
  const el = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  const say = (text, className = 'micro') => { box.replaceChildren(el('p', text, className)); };
  const working = text => { box.replaceChildren(el('span', '', 'spinner'), el('p', text, 'micro')); };
  const show = async token => {
    // A payment is seen by the server a few seconds after the buyer comes back.
    const until = Date.now() + (returning ? 45000 : 0);
    if (returning) working(RW.wait);
    for (;;) {
      const ai = await fetchReport(vin, token);
      if (ai) return renderReport(box, ai, car);
      if (Date.now() >= until) return false;
      await new Promise(done => setTimeout(done, 3000));
    }
  };
  const pay = async token => {
    working(RW.paying);
    try {
      const answer = await post('/functions/v1/web-checkout', {vin, return_to: location.origin + location.pathname}, token);
      if (answer.unlocked) return show(token);
      if (typeof answer.url === 'string') location.href = answer.url;
      else throw new Error('no url');
    } catch { askToBuy(RW.err); }
  };
  const askForEmail = () => {
    const form = el('form', '', 'buy-form');
    const email = el('input');
    email.type = 'email'; email.required = true; email.autocomplete = 'email'; email.placeholder = RW.email;
    const send = el('button', RW.send);
    const note = el('p', RW.intro, 'micro');
    form.append(note, email, send);
    form.addEventListener('submit', async event => {
      event.preventDefault();
      send.disabled = true;
      try {
        await post('/auth/v1/otp', {email: email.value.trim(), create_user: true});
        askForCode(email.value.trim());
      } catch { note.textContent = RW.err; send.disabled = false; }
    });
    box.replaceChildren(form);
    email.focus();
  };
  const askForCode = address => {
    const form = el('form', '', 'buy-form');
    const code = el('input');
    code.inputMode = 'numeric'; code.autocomplete = 'one-time-code'; code.required = true; code.placeholder = RW.code;
    const go = el('button', RW.go);
    const note = el('p', address, 'micro');
    form.append(note, code, go);
    form.addEventListener('submit', async event => {
      event.preventDefault();
      go.disabled = true;
      try {
        const session = await post('/auth/v1/verify', {type: 'email', email: address, token: code.value.trim()});
        saveUser({access_token: session.access_token, refresh_token: session.refresh_token, expires_at: session.expires_at});
        await pay(session.access_token);
      } catch { note.textContent = RW.bad; go.disabled = false; }
    });
    box.replaceChildren(form);
    code.focus();
  };
  function askToBuy(problem) {
    const button = el('button', RW.buy, 'buy-button');
    button.type = 'button';
    button.addEventListener('click', async () => {
      const token = await userToken();
      if (token) pay(token); else askForEmail();
    });
    box.replaceChildren(...(problem ? [el('p', problem, 'micro')] : []), button, el('p', RW.note, 'micro'));
  }
  try {
    const token = await userToken();
    if (token && (await show(token)) !== false) return;
  } catch { /* Not signed in or offline: the offer below stays. */ }
  askToBuy(returning ? RW.err : '');
}

async function describe(box, vin) {
  const wait = document.createElement('p');
  wait.className = 'micro';
  wait.textContent = WRITING[PAGE_LANG] || WRITING.en;
  box.append(wait);
  try {
    const data = await post('/functions/v1/analyze-vin', {vin, locale: PAGE_LANG, gated: true}, await guestToken());
    const summary = data?.ai?.summary;
    if (typeof summary === 'string' && summary.trim()) {
      const heading = document.createElement('h2');
      heading.textContent = ABOUT[PAGE_LANG] || ABOUT.en;
      const text = document.createElement('p');
      text.textContent = summary.trim();
      box.append(heading, text);
    }
  } catch { /* No description (offline or daily limit): the specifications stay. */ }
  wait.remove();
}

for (const decoder of document.querySelectorAll('.vin-decoder')) {
  const form = decoder.querySelector('form');
  const input = form.querySelector('input');
  const button = form.querySelector('button');
  const status = decoder.querySelector('.vin-status');
  const output = decoder.querySelector('.vin-output');
  const copy = Object.fromEntries([...decoder.querySelectorAll('[data-copy]')].map(el => [el.dataset.copy, el.textContent]));
  let pending = false;
  const back = new URLSearchParams(location.search).get('vin');
  let returning = /^[A-HJ-NPR-Z0-9]{17}$/i.test(back || '');
  try { input.value = localStorage.getItem('vinai:last-vin') || ''; } catch { /* Storage can be disabled. */ }
  if (returning) input.value = back.toUpperCase();
  input.addEventListener('input', () => {
    const start = input.selectionStart;
    input.value = input.value.toUpperCase();
    if (start !== null) input.setSelectionRange(start, start);
    input.removeAttribute('aria-invalid');
    status.textContent = '';
  });
  const el = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (pending) return;
    const vin = input.value.trim().toUpperCase();
    input.value = vin;
    if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(vin)) {
      output.replaceChildren();
      status.textContent = copy.invalid;
      input.setAttribute('aria-invalid', 'true');
      input.focus();
      return;
    }
    try { localStorage.setItem('vinai:last-vin', vin); } catch { /* Optional persistence. */ }
    pending = true;
    button.disabled = true;
    status.textContent = copy.loading;
    output.setAttribute('aria-busy', 'true');
    output.replaceChildren();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(`https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/${vin}?format=json`, {signal:controller.signal, credentials:'omit', referrerPolicy:'no-referrer'});
      if (!response.ok) throw new Error('NHTSA request failed');
      const payload = await response.json();
      const row = payload?.Results?.[0];
      if (!row || typeof row !== 'object') throw new Error('Invalid NHTSA response');
      const clean = value => typeof value === 'string' ? value.trim() : '';
      const codes = clean(row.ErrorCode).split(',').map(s => s.trim()).filter(Boolean);
      if (!clean(row.Make) || !clean(row.Model) || codes.some(code => code !== '0')) {
        output.append(el('p', copy.unavailable));
      } else {
        output.append(el('h2', copy.result));
        const specs = el('dl', '', 'specs');
        const engine = [clean(row.DisplacementL) && `${Number(Number(row.DisplacementL).toFixed(1)) || row.DisplacementL} L`, clean(row.EngineCylinders) && `${row.EngineCylinders} ${copy.cylinders}`, clean(row.FuelTypePrimary) && say('fuel', row.FuelTypePrimary)].filter(Boolean).join(' · ');
        const fields = {make:row.Make, model:row.Model, year:row.ModelYear, trim:row.Trim, engine, transmission:clean(row.TransmissionStyle) && say('transmission', row.TransmissionStyle), drive:clean(row.DriveType) && say('drive', row.DriveType), body:clean(row.BodyClass) && say('body', row.BodyClass), country:clean(row.PlantCountry) && say('country', row.PlantCountry)};
        for (const [key, value] of Object.entries(fields)) {
          if (!clean(value)) continue;
          const item = el('div');
          item.append(el('dt', copy[key]), el('dd', value));
          specs.append(item);
        }
        output.append(specs, el('p', copy.source, 'micro'));
        const box = el('div', '', 'vin-about');
        output.append(box);
        describe(box, vin);
        const paid = el('div', '', 'vin-paid');
        if (WEB_PAY) output.append(paid);
        if (WEB_PAY) offer(paid, vin, returning, {make: row.Make, model: row.Model, modelYear: row.ModelYear});
        returning = false;
      }
      status.textContent = '';
      button.textContent = copy.decode;
    } catch {
      status.textContent = copy.network;
      button.textContent = copy.retry;
    } finally {
      clearTimeout(timeout);
      pending = false;
      button.disabled = false;
      output.removeAttribute('aria-busy');
    }
  });
  if (returning) { history.replaceState(null, '', location.pathname); form.requestSubmit(); }
}
