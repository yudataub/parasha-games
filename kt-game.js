/* kt-game.js – שכבה משותפת למשחקי הפרשה (kol-toda.co.il/parasha-games ומשחקי הפרשה הישנים ב-apps/) – מ-7.11.2026.
   כמו בחידוני ההלכה ומקור חיים: רישום שם/כיתה/בית ספר (אותו "hq-me" – מי שנרשם שם מזוהה גם כאן), 10 נקודות לכל
   תשובה נכונה, מחמאות שמתפתחות לפי מספר התשובות, משפטי אהבת ה', צלילי רצף, דרגות ולוח מצטיינים (למשחק, לכל
   משחקי הפרשה, לכיתות). השרת: Apps Script נפרד, גיליון "משחקי הפרשה – נקודות" (torah-game/parasha-games-server).

   חיבור למשחק (שלוש נקודות בלבד):
     <script src="kt-game.js"></script>                      (בדף ב-apps/: src="../parasha-games/kt-game.js")
     KT.init({ id: "bereshit", title: "בראשית – סידור הבריאה" });
     KT.ok()     – תשובה/צעד נכון (מוסיף 10 נקודות, צליל ומחמאה). KT.ok(2) = 20 נקודות.
     KT.ok(1, key) – עם מזהה שאלה: במשחק שאפשר לחזור בו על שיעור, שאלה שכבר נענתה נכון לא נותנת שוב נקודות.
     KT.ok(1, null, 5) – נקודות מדויקות (5 על ניסיון שני).
     KT.bad()    – טעות (צליל עדין ומילת עידוד; לא מוריד נקודות).
     KT.init({..., quiet: true}) – נְקֻדּוֹת, רִשּׁוּם וְלוּחַ בְּלִי צְלִילִים וּמַחְמָאוֹת שֶׁל הַשִּׁכְבָה (לְמִשְׂחָק שֶׁיֵּשׁ לוֹ מִשֶּׁלּוֹ).
     KT.stage()  – סוף שלב (29.11.2026): תרועה, קונפטי ומחמאה. במשחק ישן נקרא לבד דרך showLessonSummary וכו' (hookStages).
     KT.end()    – סוף המשחק: זיקוקים, קונפטי, מחמאה לפי הציון; שומר את הנקודות בשרת ופותח את לוח המצטיינים. אחרי end, ה-ok הבא פותח סבב חדש.
   הדף לא נשבר אם הקובץ לא נטען: במשחקים קוראים ל-window.KT && KT.ok(). */
(function () {
  var API_URL = "https://script.google.com/macros/s/AKfycbwxMBxKv7Cl1DvmuBsfnfexPr9FHRNBD6GU-vyRNRHeBsTyxfi99rU9CMPocAT291Na/exec";
  var HOME = (location.pathname.indexOf("/parasha-games/") !== -1 ? "" : "../parasha-games/") + "index.html";
  // מָדוֹרִים (2.12.2026, הַמִּשְׁתַּמֵּשׁ): כָּל מִשְׂחָק בַּמָּדוֹר מְקַבֵּל לוּחַ "כָּל חִידוּנֵי הַמָּדוֹר" (סְכוּם הַנְּקֻדּוֹת בְּכֻלָּם) וְקִשּׁוּר חֲזָרָה לַמָּדוֹר
  var GROUPS = [
    { e: "🕎", t: "חֲנֻכָּה", home: "https://www.kol-toda.co.il/t/chanuka.html#ch_games", games: "gf3ec4456a64a g0964d37170c1 ge7b6b18c2ce3 g65cf051a2c96 g49214d77036c g18c13b3df128 g421d089492d1 gc5f9efd0509e ga62c72af25e9 gfb0eedfb379d g3051d09cc6e4 gee753b3544e8 gbd7c0abe52b2 g206d0273029e g73e47fffbce2 g4ad9c60742c8 g932d933bed23 g21c537ca6b3c g98589d1d0f55 g3939f3707413 g04c46f59b7db g3292bd92eb60" },
    // כֹּה עָשׂוּ תַּנָּאֵינוּ (14.12.2026): 52 הַמִּשְׂחָקִים שֶׁעָבְרוּ מִ-Netlify לְ-kah-asu-games/ (catalog-kit/kah_asu_games/build.py --ids)
    { e: "📜", t: "כֹּה עָשׂוּ תַּנָּאֵינוּ", home: "https://sfarim.kol-toda.co.il/%D7%A1%D7%A4%D7%A8%D7%99%20%D7%99%D7%94%D7%95%D7%93%D7%94%20%D7%98%D7%90%D7%95%D7%91/%D7%9B%D7%94%20%D7%A2%D7%A9%D7%95%20%D7%AA%D7%A0%D7%90%D7%99%D7%A0%D7%95%20%D7%94%D7%97%D7%93%D7%A9.html", games: "kah-01-shem-hameforash kah-02-pidyon-haben kah-03-kibud-em kah-04-kavod-tora kah-05-gal-egozim kah-06-ir-shekana kah-07-akiva-vrachel kah-08-avanim-shchaku kah-09-meuchar-lveitmidrash kah-10-neheneh-meamalo kah-11-tfilat-nachriya kah-12-ir-shel-zahav kah-13-bikur-cholim kah-14-mitpalel-mekatzer kah-15-tarnegol-ner-chamor kah-16-dagim-vshual kah-17-mim-rishonim kah-18-yochanan-hasandlar kah-19-krishat-shma kah-20-tzedaka-bat kah-21-magefa-talmidim kah-22-nitzlu-mishodedim kah-23-yeled-hashavui kah-24-heid-al-atzmo kah-25-tzedaka-elazar kah-26-ten-lo-mishelo kah-133-etz-hacharuvim kah-134-sod-hamaasim kah-135-aba-hagashem kah-136-bait-shel-kulam kah-137-sheleg-esh kah-138-nasi-lemalachi kah-139-sod-ohel-kohen kah-140-arba-meot-zehuvim kah-141-seuda-shenelma kah-142-sod-haregel kah-143-hapatish-vhatinok kah-144-sod-hakol-mishamayim kah-145-sod-baaliyat-hagag kah-146-hatzel-hakadosh kah-147-sod-haaron kah-148-hatinok-shegadal kah-149-haotzar kah-150-haashan-lchalot kah-151-hashulchan-hametnadned kah-152-haeven-hameofefet kah-153-haizim-vhadubim kah-154-sod-hatfila kah-155-sod-hayareach kah-156-sod-hayayin kah-157-haarye-vhayeladim kah-158-sod-heafar kah-334-michtavim-mehar-habait kah-335-haletaa-shehitzila kah-336-hanasi-shemazag kah-341-hashual-vehanechama" },
    // שַׁלְשֶׁלֶת הַנְּשִׂיאוּת (24.12.2026): אַרְבַּעַת הַחִידוּנִים שֶׁל dorot/mi-hanasi/ (catalog-kit/build_mi_hanasi.py)
    { e: "👑", t: "שַׁלְשֶׁלֶת הַנְּשִׂיאוּת", home: "https://www.kol-toda.co.il/dorot/mi-hanasi/", games: "nasi-who nasi-rev nasi-hard nasi-chain" },
    // גְּדוֹלֵי הָאַחֲרוֹנִים (25.12.2026): 71 הַחִידוֹנִים שֶׁל hidonim-acharonim/ (הַחִבּוּר: hidonim-acharonim/kt.js)
    { e: "🕯️", t: "גְּדוֹלֵי הָאַחֲרוֹנִים", home: "https://www.kol-toda.co.il/hidonim-acharonim/", games: "ach-beit-yosef ach-rema ach-arizal ach-galante ach-levush ach-alkabetz ach-alshich ach-maharal ach-maharsha ach-bach ach-shla ach-tosfot-yom-tov ach-taz ach-shach-hakohen ach-magen-avraham ach-shabazi ach-chacham-tzvi ach-ohr-hachaim ach-yaavetz ach-ramchal ach-besht ach-chida ach-gra ach-noda-beyehuda ach-yesod-veshoresh ach-magid ach-elimelech ach-rashash ach-baal-hatanya ach-chozeh-lublin ach-levi-yitzhak ach-magid-dubno ach-eybeschutz ach-ohev-israel ach-chaim-volozhin ach-baruch-mezhibozh ach-sasov ach-baruch-frankel ach-simcha-bunim ach-mittler ach-nachman ach-rimanov ach-chaim-palachi ach-kotzk ach-ruzhin ach-sanz ach-tzemach-tzedek ach-maharash ach-israel-mishklov ach-chatam-sofer ach-akiva-eiger ach-kitzur ach-salanter ach-hirsch ach-kalisher ach-malbim ach-netziv ach-mohliver ach-abuhatzera ach-ben-ish-hai ach-kaf-hachaim ach-chofetz-chaim ach-or-sameach ach-tzadok-hakohen ach-sonnenfeld ach-reb-chaim-brisk ach-ropshitz ach-montefiore ach-sfat-emet ach-yaakov-meir ach-rashab" },
    // גְּדוֹלֵי הַדּוֹרוֹת הָאַחֲרוֹנִים (25.12.2026): 116 הַחִידוֹנִים שֶׁל hidonim-gdolei-hadorot/ (אוֹתוֹ kt.js)
    { e: "✨", t: "גְּדוֹלֵי הַדּוֹרוֹת הָאַחֲרוֹנִים", home: "https://www.kol-toda.co.il/hidonim-gdolei-hadorot/", games: "dor-k-chesed dor-k-kotel dor-k-lita dor-k-rashiim dor-k-musar dor-k-porat dor-k-maarav dor-k-shoah dor-k-poskim dor-k-merkaz dor-k-sfarim dor-k-shlichim dor-rav-kook dor-shkop dor-fatiya dor-chaim-ozer dor-uziel dor-baruch-ber dor-isser-zalman dor-bengis dor-unterman dor-finkel dor-schenirer dor-levenstein dor-elchanan dor-herzog dor-hanazir dor-dessler dor-shmuelevitz dor-kotler dor-meir-shapiro dor-moutzafi dor-attia dor-nechama-leibowitz dor-kamenetsky dor-feinstein dor-baba-sali dor-aryeh-levin dor-frank dor-charlap dor-chazon-ish dor-piaseczno dor-rayatz dor-baal-hasulam dor-teichtal dor-nisim dor-tzvi-yehuda dor-mashash dor-kadir-tzaban dor-yisraeli dor-neria dor-kapach dor-goren dor-shlomo-zalman dor-simcha-kook dor-avraham-shapira dor-shalom-mashash dor-carlebach dor-zilber dor-ben-zion-abba-shaul dor-elyashiv dor-lubavitch dor-ovadia dor-haim-halevi dor-getz dor-kahaneman dor-steipler dor-shach dor-shvadron dor-chacham-shalom dor-sacks dor-lichtenstein dor-kaduri dor-tzadka dor-mordechai-eliyahu dor-mazuz dor-abergel dor-vishlitzky dor-bakshi-doron dor-wosner dor-wolbe dor-tzitz-eliezer dor-zuckerman dor-steinman dor-schwartz dor-nemirovsky dor-karelitz dor-kanievsky dor-druckman dor-hanan-porat dor-kamil dor-galinsky dor-lopian dor-rotenberg dor-miller dor-edes dor-pinkus dor-tavger dor-yocheved-segal dor-meir-chadash dor-hutner dor-friedlander dor-neuwirth dor-tukachinsky dor-sorotzkin dor-abramsky dor-brisker-rav dor-weinberg dor-oshry dor-minchat-yitzchak dor-soloveitchik-boston dor-kasher dor-zevin dor-margaliot dor-steinsaltz dor-hedaya" },
    // עוֹד חָמֵשׁ סְדָרוֹת רָמָה ג׳ (25.12.2026), אוֹתוֹ hidonim-acharonim/kt.js
    { e: "🏺", t: "הַתַּנָּאִים", home: "https://www.kol-toda.co.il/hidonim-tannaim/", games: "tan-abba-hilkia tan-abba-gurion tan-abba-tachna tan-abba-yudan tan-akiva tan-bar-kapara tan-bava-ben-buta tan-beit-shammai-beit-hillel tan-ben-zoma tan-halafta-kfar-hanania tan-chama-oshaya tan-hanan tan-hanina-bar-hama tan-hanina-ben-dosa tan-rabi-hiya tan-honi tan-dama tan-elazar-ben-arach tan-elazar-ben-azarya tan-elazar-ben-shamua tan-elazar-b-shimon tan-elazar-b-tzadok tan-elazar-bartuta tan-eliezer-ben-daglai tan-eliezer tan-hillel tan-meir tan-menachem-b-yosi tan-nachum tan-nakdimon tan-nitai tan-onkelos tan-pinchas-ben-yair tan-gamliel-hazaken tan-gamliel-yavne tan-rashbi tan-shamai tan-shimon-ben-halafta tan-shimon-ben-elazar tan-rashbag tan-shimon-ben-shatach tan-shimon-hatzadik tan-shmaya-avtalyon tan-shmuel-hakatan tan-tarfon tan-rabi-tzadok tan-yehoshua tan-yehoshua-ben-perachya tan-yehuda-bar-ilai tan-yehuda-ben-bava tan-rebi tan-yishmael tan-yishmael-b-yosi tan-ryb-z tan-yonatan-ben-uziel tan-rabi-yonatan tan-yosi-ben-halafta tan-yosi-ben-yochanan tan-yosi-ben-yoezer" },
    { e: "📜", t: "הָאָמוֹרָאִים", home: "https://www.kol-toda.co.il/hidonim-amoraim/", games: "amo-abaye amo-gen-amoraim amo-hanina-bar-hama amo-mar-ukva amo-mar-zutra amo-oshaya amo-rabba-bar-bar-hana amo-rabba amo-rabbi-abahu amo-rabbi-frida amo-rav-ashi amo-rav-chisda amo-rav-huna amo-rav-nachman amo-rav-papa amo-rav-yosef amo-rav amo-rava amo-ravina amo-reish-lakish amo-shimon-bar-ba amo-shmuel amo-yanai amo-yehoshua-ben-levi amo-yochanan amo-yonatan-amora amo-zakai-dkabul amo-zeira" },
    { e: "🖋️", t: "הָרִאשׁוֹנִים", home: "https://www.kol-toda.co.il/hidonim-rishonim/", games: "ris-abarbanel ris-arbaat-hashvuyim ris-bartenura ris-chovot-halevavot ris-efraim-enkawa ris-ibn-ezra ris-maharam-rothenburg ris-raavad ris-rabbenu-gershom ris-rabbenu-tam ris-rabbenu-yona ris-rambam ris-ramban ris-rashba ris-rashbam ris-rashi ris-ri-migash ris-rif ris-rihal ris-rivash ris-rosh ris-shmuel-hanagid ris-tur ris-yehuda-hachasid" },
    { e: "🙏", t: "הַתְּפִלָּה", home: "https://www.kol-toda.co.il/hidonei-tefila/", games: "tfl-1-maala tfl-2-avot-uzmanim tfl-3-boker tfl-4-shema tfl-5-shmone-esre tfl-6-halacha" },
    { e: "🧠", t: "רָמָה ג׳", home: "https://www.kol-toda.co.il/hidonim-rama-gimel/", games: "rgm-shemot rgm-gideon rgm-gomel rgm-shvat rgm-shema rgm-avot rgm-metziot rgm-zechut rgm-eliyahu rgm-mikdash rgm-ata rgm-ktavrashi rgm-vayigash rgm-melech rgm-givonim rgm-borer rgm-esther rgm-bikurim rgm-tehilim rgm-kibud" },
    // חִידוֹנֵי פָּרָשַׁת הַשָּׁבוּעַ (26.12.2026): 305, מָדוֹר לְכָל חֻמָּשׁ כְּדֵי שֶׁכְּתֹבֶת הַלּוּחַ לֹא תִּהְיֶה אֲרֻכָּה מִדַּי; hidonim-acharonim/kt.js. לֹא קָשׁוּר לְ-pninei/
    { e: "📖", t: "פָּרָשַׁת הַשָּׁבוּעַ – בְּרֵאשִׁית", home: "https://www.kol-toda.co.il/hidonei-parasha/#ch-bereshit", games: "prs-bereshit-1 prs-bereshit-2 prs-bereshit-3 prs-bereshit-4 prs-bereshit-5 prs-bereshit-6 prs-noach-1 prs-noach-2 prs-noach-3 prs-noach-4 prs-noach-5 prs-noach-6 prs-lechlecha-1 prs-lechlecha-2 prs-lechlecha-3 prs-lechlecha-4 prs-lechlecha-5 prs-lechlecha-6 prs-vayera-1 prs-vayera-2 prs-vayera-3 prs-vayera-4 prs-vayera-5 prs-vayera-6 prs-chayeisara-1 prs-chayeisara-2 prs-chayeisara-3 prs-chayeisara-4 prs-chayeisara-5 prs-chayeisara-6 prs-toldot-1 prs-toldot-2 prs-toldot-3 prs-toldot-4 prs-toldot-5 prs-toldot-6 prs-vayetze-1 prs-vayetze-2 prs-vayetze-3 prs-vayetze-4 prs-vayetze-5 prs-vayetze-6 prs-vayishlach-1 prs-vayishlach-2 prs-vayishlach-3 prs-vayishlach-4 prs-vayishlach-5 prs-vayishlach-6 prs-vayeshev-1 prs-vayeshev-2 prs-vayeshev-3 prs-vayeshev-4 prs-vayeshev-5 prs-vayeshev-6 prs-miketz-1 prs-miketz-2 prs-miketz-3 prs-miketz-4 prs-miketz-5 prs-miketz-6 prs-vayigash-1 prs-vayigash-2 prs-vayigash-3 prs-vayigash-4 prs-vayigash-5 prs-vayigash-6 prs-vayechi-1 prs-vayechi-2 prs-vayechi-3 prs-vayechi-4 prs-vayechi-5 prs-vayechi-6" },
    { e: "📖", t: "פָּרָשַׁת הַשָּׁבוּעַ – שְׁמוֹת", home: "https://www.kol-toda.co.il/hidonei-parasha/#ch-shemot", games: "prs-shemot-1 prs-shemot-2 prs-shemot-3 prs-shemot-4 prs-shemot-5 prs-shemot-6 prs-vaera-1 prs-vaera-2 prs-vaera-3 prs-vaera-4 prs-vaera-5 prs-vaera-6 prs-bo-1 prs-bo-2 prs-bo-3 prs-bo-4 prs-bo-5 prs-bo-6 prs-beshalach-1 prs-beshalach-2 prs-beshalach-3 prs-beshalach-4 prs-beshalach-5 prs-beshalach-6 prs-yitro-1 prs-yitro-2 prs-yitro-3 prs-yitro-4 prs-yitro-5 prs-yitro-6 prs-mishpatim-1 prs-mishpatim-2 prs-mishpatim-3 prs-mishpatim-4 prs-mishpatim-5 prs-mishpatim-6 prs-teruma-1 prs-teruma-2 prs-teruma-3 prs-teruma-4 prs-teruma-5 prs-teruma-6 prs-tetzaveh-1 prs-tetzaveh-2 prs-tetzaveh-3 prs-tetzaveh-4 prs-tetzaveh-5 prs-tetzaveh-6 prs-kitisa-1 prs-kitisa-2 prs-kitisa-3 prs-kitisa-4 prs-kitisa-5 prs-kitisa-6 prs-vayakhel-pekudei-1 prs-vayakhel-pekudei-2 prs-vayakhel-pekudei-3 prs-vayakhel-pekudei-4 prs-vayakhel-pekudei-5 prs-vayakhel-pekudei-6" },
    { e: "📖", t: "פָּרָשַׁת הַשָּׁבוּעַ – וַיִּקְרָא", home: "https://www.kol-toda.co.il/hidonei-parasha/#ch-vayikra", games: "prs-vayikra-1 prs-vayikra-2 prs-vayikra-3 prs-vayikra-4 prs-vayikra-5 prs-vayikra-6 prs-tzav-1 prs-tzav-2 prs-tzav-3 prs-tzav-4 prs-tzav-5 prs-tzav-6 prs-shemini-1 prs-shemini-2 prs-shemini-3 prs-shemini-4 prs-shemini-5 prs-shemini-6 prs-metzora-4 prs-metzora-6 prs-tazria-4 prs-tazria-6 prs-tazria-metzora-1 prs-tazria-metzora-2 prs-tazria-metzora-3 prs-tazria-metzora-5 prs-acharei-4 prs-acharei-6 prs-acharei-kedoshim-1 prs-acharei-kedoshim-2 prs-acharei-kedoshim-3 prs-acharei-kedoshim-5 prs-kedoshim-4 prs-kedoshim-6 prs-emor-1 prs-emor-2 prs-emor-3 prs-emor-4 prs-emor-5 prs-emor-6 prs-behar-bechukotai-1 prs-behar-bechukotai-2 prs-behar-bechukotai-3 prs-behar-bechukotai-5 prs-behar-4 prs-behar-6 prs-bechukotai-4 prs-bechukotai-6" },
    { e: "📖", t: "פָּרָשַׁת הַשָּׁבוּעַ – בְּמִדְבַּר", home: "https://www.kol-toda.co.il/hidonei-parasha/#ch-bamidbar", games: "prs-bamidbar-1 prs-bamidbar-2 prs-bamidbar-3 prs-bamidbar-4 prs-bamidbar-5 prs-bamidbar-6 prs-masei-1 prs-masei-2 prs-masei-3 prs-masei-4 prs-masei-5 prs-masei-6 prs-naso-1 prs-naso-2 prs-naso-3 prs-naso-4 prs-naso-5 prs-naso-6 prs-behaalotcha-1 prs-behaalotcha-2 prs-behaalotcha-3 prs-behaalotcha-4 prs-behaalotcha-5 prs-behaalotcha-6 prs-shelach-1 prs-shelach-2 prs-shelach-3 prs-shelach-4 prs-shelach-5 prs-shelach-6 prs-korach-1 prs-korach-2 prs-korach-3 prs-korach-4 prs-korach-5 prs-korach-6 prs-chukat-1 prs-chukat-2 prs-chukat-3 prs-chukat-4 prs-chukat-5 prs-chukat-6 prs-balak-1 prs-balak-2 prs-balak-3 prs-balak-4 prs-balak-5 prs-balak-6 prs-pinchas-1 prs-pinchas-2 prs-pinchas-3 prs-pinchas-4 prs-pinchas-5 prs-pinchas-6 prs-matot-1 prs-matot-2 prs-matot-3 prs-matot-4 prs-matot-5 prs-matot-6" },
    { e: "📖", t: "פָּרָשַׁת הַשָּׁבוּעַ – דְּבָרִים", home: "https://www.kol-toda.co.il/hidonei-parasha/#ch-devarim", games: "prs-devarim-1 prs-devarim-2 prs-devarim-3 prs-devarim-4 prs-devarim-5 prs-devarim-6 prs-vaetchanan-1 prs-vaetchanan-2 prs-vaetchanan-3 prs-vaetchanan-4 prs-vaetchanan-5 prs-vaetchanan-6 prs-ekev-1 prs-ekev-2 prs-ekev-3 prs-ekev-4 prs-ekev-5 prs-ekev-6 prs-reeh-1 prs-reeh-2 prs-reeh-3 prs-reeh-4 prs-reeh-5 prs-reeh-6 prs-shoftim-1 prs-shoftim-2 prs-shoftim-3 prs-shoftim-4 prs-shoftim-5 prs-shoftim-6 prs-ki-tetze-1 prs-ki-tetze-2 prs-ki-tetze-3 prs-ki-tetze-4 prs-ki-tetze-5 prs-ki-tetze-6 prs-ki-tavo-1 prs-ki-tavo-2 prs-ki-tavo-3 prs-ki-tavo-4 prs-ki-tavo-5 prs-ki-tavo-6 prs-nitzavim-3 prs-nitzavim-1 prs-nitzavim-2 prs-nitzavim-4 prs-nitzavim-5 prs-nitzavim-6 prs-vayelech-1 prs-vayelech-2 prs-vayelech-4 prs-vayelech-5 prs-vayelech-6 prs-haazinu-1 prs-haazinu-2 prs-haazinu-3 prs-haazinu-4 prs-haazinu-5 prs-haazinu-6 prs-vezot-habracha-1 prs-vezot-habracha-2 prs-vezot-habracha-3 prs-vezot-habracha-4 prs-vezot-habracha-5 prs-vezot-habracha-6" },
    // חִידוֹנֵי אֶתְגָּר עַל חֻמַּשׁ דְּבָרִים (26.12.2026): 35; hidonim-acharonim/kt.js
    { e: "🏔️", t: "חֻמַּשׁ דְּבָרִים", home: "https://www.kol-toda.co.il/hidonei-devarim/", games: "dvr-28 dvr-29 dvr-30 dvr-31 dvr-32 dvr-33 dvr-34 dvr-35 dvr-36 dvr-37 dvr-38 dvr-39 dvr-40 dvr-41 dvr-42 dvr-43 dvr-44 dvr-45 dvr-46 dvr-47 dvr-48 dvr-49 dvr-50 dvr-51 dvr-52 dvr-53 dvr-54 dvr-55 dvr-56 dvr-56b dvr-56c dvr-57 dvr-57b dvr-58 dvr-59" }
  ];
  function group() { for (var i = 0; i < GROUPS.length; i++) if ((" " + GROUPS[i].games + " ").indexOf(" " + G.id + " ") !== -1) return GROUPS[i]; return null; }
  var PER_RIGHT = 10, DEFAULT_NAME = "תַּלְמִיד יָקָר";
  var GR = { a: "א", b: "ב", c: "ג", d: "ד", e: "ה", f: "ו", g: "ז", h: "ח" };

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }
  function me() { try { return JSON.parse(get("hq-me") || "null") || {}; } catch (e) { return {}; } }
  function real(m) { return !!(m && m.name && m.cls && m.school); }
  function esc(x) { var d = document.createElement("div"); d.textContent = x == null ? "" : String(x); return d.innerHTML; }
  function nk(x) { return String(x || "").toLowerCase().replace(/[^א-תa-z0-9]/g, ""); }
  function el(tag, attrs, html) { var e = document.createElement(tag); for (var k in attrs || {}) e.setAttribute(k, attrs[k]); if (html != null) e.innerHTML = html; return e; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var BAG = {};
  function draw(key, list) { if (!BAG[key] || !BAG[key].length) BAG[key] = shuffle(list); return BAG[key].pop(); }
  function nm(s) { return s.replace("{n}", esc(me().name || DEFAULT_NAME)); }

  /* ---------- צלילים (כמו בחידוני הדינים) ---------- */
  var ac = null;
  function muted() { return get("hq-mute") === "1"; }
  function tone(freqs, step) {
    if (muted()) return;
    try {
      if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
      freqs.forEach(function (f, i) {
        var o = ac.createOscillator(), g = ac.createGain();
        o.type = "sine"; o.frequency.value = f; o.connect(g); g.connect(ac.destination);
        var t = ac.currentTime + i * step;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + step * 0.95);
        o.start(t); o.stop(t + step);
      });
    } catch (e) {}
  }
  /* פַּעֲמוֹן (29.11.2026, הַמִּשְׁתַּמֵּשׁ: "עַל תְּשׁוּבָה נְכוֹנָה צְלִיל יָפֶה"): צְלִיל עִם הַרְמוֹנִיּוֹת שֶׁדּוֹעֵךְ לְאַט, בִּמְקוֹם צַפְצוּף */
  function bell(freqs, step, vol) {
    if (muted()) return;
    try {
      if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === "suspended" && ac.resume) ac.resume();
      var t0 = ac.currentTime + 0.01;
      freqs.forEach(function (f, i) {
        var t = t0 + i * step;
        [[1, 1, 0.9], [2, 0.32, 0.5], [3.01, 0.1, 0.3]].forEach(function (h) {
          var o = ac.createOscillator(), g = ac.createGain();
          o.type = "sine"; o.frequency.value = f * h[0]; o.connect(g); g.connect(ac.destination);
          g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime((vol || 0.2) * h[1], t + 0.008);
          g.gain.exponentialRampToValueAtTime(0.0001, t + h[2]);
          o.start(t); o.stop(t + h[2] + 0.05);
        });
      });
    } catch (e) {}
  }
  var SCALE = [523, 587, 659, 698, 784, 880, 988, 1047, 1175, 1319, 1397, 1568];
  function soundStreak(n) {
    if (n >= 10 && n % 10 === 0) { bell([523, 659, 784, 1047, 1319, 1047, 1319, 1568], 0.1, 0.2); return; }
    var m = Math.min(n, 9), k = Math.min(m + 1, 5), base = Math.min(m - 1, 6);
    bell(SCALE.slice(base, base + Math.max(2, k)), Math.max(0.06, 0.11 - m * 0.005));
  }
  /* סוֹף שָׁלָב (29.11.2026): תְּרוּעָה וְאַחֲרֶיהָ נִצְנוּץ שֶׁל פַּעֲמוֹנִים – גָּדוֹל וּמְיֻחָד יוֹתֵר מִתְּשׁוּבָה */
  function soundStage() {
    var G4 = 392, C5 = 523, E5 = 659, G5 = 784, C6 = 1047, E6 = 1319, G6 = 1568;
    song([[[C5, G4], .11], [[C5, G4], .11], [[C5, G4], .11], [[E5, C5], .34], [[G5, E5], .13], [[E5, C5], .13], [[C6, G5, E5], .9]]);
    setTimeout(function () { bell([C6, E6, G6, 2093, G6, 2093], 0.07, 0.12); }, 1000);
  }
  /* זִקּוּקִים (סוֹף הַמִּבְחָן): פִּצּוּץ עָמֹק וְאַחֲרָיו נִפְצוּצִים קְטַנִּים */
  function pop(at, big) {
    var len = big ? 0.5 : 0.22, buf = ac.createBuffer(1, Math.floor(ac.sampleRate * len), ac.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, big ? 2.5 : 5);
    var s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    f.type = "lowpass"; f.frequency.value = big ? 1500 : 5000;
    s.buffer = buf; s.connect(f); f.connect(g); g.connect(ac.destination);
    g.gain.value = big ? 0.45 : 0.12; s.start(ac.currentTime + at);
  }
  function soundFireworks(n) {
    if (muted()) return;
    try {
      if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
      for (var k = 0; k < (n || 6); k++) {
        var at = 0.4 + k * 0.6 + Math.random() * 0.25; pop(at, true);
        for (var j = 0; j < 6; j++) pop(at + 0.12 + Math.random() * 0.4, false);
      }
    } catch (e) {}
  }

  /* ---------- קוֹנְפֶטִי וְזִקּוּקִים עַל הַמָּסָךְ (29.11.2026) ---------- */
  var FX = null, FX_COL = ["#ff5e7e", "#ffd23f", "#7b5cff", "#3ec7a6", "#ff9a3c", "#4fc3f7", "#ffffff", "#ff7af6"];
  function fxLayer() {
    if (FX && FX.c.isConnected) return FX;
    var c = document.createElement("canvas");
    c.setAttribute("aria-hidden", "true");
    c.style.cssText = "position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:9996";
    document.body.appendChild(c);
    FX = { c: c, x: c.getContext("2d"), p: [], run: false };
    return FX;
  }
  function addP(p) { var f = fxLayer(); if (f.p.length < 1400) f.p.push(p); }
  function burst(x, y, n, speed, kind) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, v = speed * (0.35 + Math.random() * 0.65);
      addP({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (kind === "conf" ? speed * 0.45 : 0), life: 1,
        decay: kind === "conf" ? 0.005 + Math.random() * 0.004 : 0.012 + Math.random() * 0.01,
        col: FX_COL[Math.floor(Math.random() * FX_COL.length)], s: kind === "conf" ? 7 + Math.random() * 6 : 2.2 + Math.random() * 2,
        kind: kind, rot: Math.random() * 6, vr: Math.random() * 0.3 - 0.15 });
    }
    animate();
  }
  function rain(n) {
    for (var i = 0; i < n; i++) addP({ x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * 0.6, vx: Math.random() * 2 - 1,
      vy: 2 + Math.random() * 3, life: 1.6, decay: 0.003, col: FX_COL[Math.floor(Math.random() * FX_COL.length)], s: 7 + Math.random() * 7,
      kind: "conf", rot: Math.random() * 6, vr: Math.random() * 0.3 - 0.15 });
    animate();
  }
  function fireworks(ms) {
    var t0 = Date.now();
    (function shot() {
      burst(innerWidth * (0.12 + Math.random() * 0.76), innerHeight * (0.1 + Math.random() * 0.35), 70, 6.5, "fw");
      if (Date.now() - t0 < ms) setTimeout(shot, 320 + Math.random() * 380);
    })();
  }
  function animate() {
    var f = FX; if (!f || f.run) return; f.run = true;
    function frame() {
      var c = f.c, w = innerWidth, h = innerHeight, r = window.devicePixelRatio || 1, x = f.x;
      if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); }
      x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, w, h);
      f.p = f.p.filter(function (p) {
        p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= p.decay;
        if (p.kind === "conf") { p.vx *= 0.985; p.vy = Math.min(p.vy + 0.09, 4.2); p.x += Math.sin(p.rot) * 0.6; }
        else { p.vx *= 0.97; p.vy = p.vy * 0.97 + 0.07; }
        if (p.life <= 0 || p.y > h + 30) return false;
        x.globalAlpha = Math.max(0, Math.min(1, p.life * 1.6)); x.fillStyle = p.col;
        if (p.kind === "conf") { x.save(); x.translate(p.x, p.y); x.rotate(p.rot); x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); }
        else { x.beginPath(); x.arc(p.x, p.y, p.s, 0, 6.3); x.fill(); }
        return true;
      });
      x.globalAlpha = 1;
      if (f.p.length) requestAnimationFrame(frame); else { f.run = false; x.clearRect(0, 0, w, h); }
    }
    requestAnimationFrame(frame);
  }
  function soundBad() { tone([330, 262], 0.18); }
  function song(seq) {
    if (muted()) return;
    try {
      if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
      var t = ac.currentTime + 0.05;
      seq.forEach(function (n) {
        n[0].forEach(function (f, j) {
          var o = ac.createOscillator(), g = ac.createGain();
          o.type = j ? "sine" : "triangle"; o.frequency.value = f; o.connect(g); g.connect(ac.destination);
          var v = j ? 0.09 : 0.2;
          g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.03);
          g.gain.exponentialRampToValueAtTime(0.0001, t + n[1] * 0.98);
          o.start(t); o.stop(t + n[1]);
        });
        t += n[1];
      });
    } catch (e) {}
  }
  function soundGrand() {
    var C4 = 262, E4 = 330, G4 = 392, C5 = 523, D5 = 587, E5 = 659, F5 = 698, G5 = 784, A5 = 880, B5 = 988, C6 = 1047;
    song([[[G4], .16], [[C5, E4], .16], [[E5, G4], .16], [[G5, C5], .38], [[E5, C5], .16], [[G5, E5], .5],
          [[A5, F5], .16], [[G5, E5], .16], [[F5, D5], .16], [[E5, C5], .16], [[D5, B5 / 2], .16], [[E5, C5], .38],
          [[G4], .14], [[C5], .14], [[E5], .14], [[G5], .14], [[C6, E5], .14], [[E5], .14], [[G5], .14], [[C6, G5], .3],
          [[B5, G5], .16], [[C6, E5, G5, C5], 1.4]]);
  }

  /* ---------- מחמאות ---------- */
  var FB_OK = ["", "נָכוֹן ✓", "הִצְלַחְתָּ! ✓", "מְצֻיָּן, {n}! ⭐", "כָּל הַכָּבוֹד, {n}! 🎯", "אֲנִי רוֹאֶה שֶׁהִשְׁקַעְתָּ מַחֲשָׁבָה, {n}! 💪",
    "עוֹד צַעַד בַּמַּסָּע שֶׁלְּךָ בַּפָּרָשָׁה, {n}! 🌟", "מַדְהִים לִרְאוֹת אֶת הַהַתְמָדָה שֶׁלְּךָ! 🎉", "מַמָּשׁ אַלּוּף, {n}! 🏆",
    "וָאוּ! 💫 אַתָּה כְּבָר מַכִּיר אֶת הַפָּרָשָׁה הַזֹּאת!"];
  var FB_OK_10 = ["אַשְׁרֶיךָ, {n}! 🌍 כָּל דְּבַר תּוֹרָה שֶׁלָּמַדְתָּ מְקָרֵב אוֹתְךָ לְהַשֵּׁם",
    "אֵין עָלֶיךָ, {n}! 👑 אַתָּה מַמָּשׁ בֶּן־בַּיִת בַּפָּרָשָׁה",
    "כֹּחַ גָּדוֹל, {n}! 🔥 הָרֶצֶף שֶׁלְּךָ מַרְשִׁים מְאוֹד",
    "אוֹצָר, {n}! 💎 כָּל תְּשׁוּבָה נְכוֹנָה הִיא עוֹד אֶבֶן יְקָרָה",
    "וָאוּ, {n}! 🚀 אַתָּה מַמְרִיא קָדִימָה",
    "יֵשׁ לְךָ רֹאשׁ שֶׁל תַּלְמִיד חָכָם, {n}! 🧠✨",
    "חֲתִיכַת תַּלְמִיד, {n}! 📚 מַמָּשׁ נֶהֱנֶה לִרְאוֹת"];
  var LOVE_OK = ["הַשֵּׁם שָׂמֵחַ כְּשֶׁאַתָּה לוֹמֵד אֶת הַתּוֹרָה שֶׁלּוֹ בְּאַהֲבָה 💖",
    "הַתּוֹרָה הִיא מַתָּנָה מֵהַשֵּׁם – וְאַתָּה פּוֹתֵחַ אוֹתָהּ! 🎁",
    "כָּל דְּבַר תּוֹרָה שֶׁלָּמַדְתָּ נִשְׁאָר אִתְּךָ לְתָמִיד 💎",
    "הַשֵּׁם אוֹהֵב אֶת הַלֵּב שֶׁלְּךָ שֶׁרוֹצֶה לָדַעַת 💗",
    "״מָה אָהַבְתִּי תוֹרָתֶךָ״ – גַּם אַתָּה אוֹהֵב אוֹתָהּ! 📖",
    "הַפָּרָשָׁה שֶׁל הַשָּׁבוּעַ הִיא מִכְתָּב אַהֲבָה מֵהַשֵּׁם אֵלֶיךָ 💌",
    "הַשֵּׁם שָׂמֵחַ כְּשֶׁיְּלָדִים לוֹמְדִים אֶת הַתּוֹרָה שֶׁלּוֹ 😊",
    "כָּל פָּסוּק שֶׁאַתָּה מַכִּיר הוּא עוֹד שְׁבִיל קָטָן אֶל הַשֵּׁם 🛤️",
    "בְּשַׁבָּת תּוּכַל לְסַפֵּר אֶת זֶה לְכֻלָּם סְבִיב הַשֻּׁלְחָן! 🕯️",
    "מִי שֶׁלּוֹמֵד תּוֹרָה – מַכִּין מַתָּנָה לְהַשֵּׁם 🎀"];
  var STAGE_OK = ["🎉 סִיַּמְתָּ שָׁלָב, {n}! מַמְשִׁיכִים לַשָּׁלָב הַבָּא 🚀", "🏅 עוֹד שָׁלָב שָׁלֵם מֵאֲחוֹרֶיךָ, {n}! אַתָּה עוֹלֶה וּמִתְעַלֶּה",
    "🌟 עוֹד שָׁלָב בַּמַּסָּע, {n}! הַשֵּׁם שָׂמֵחַ בְּכָל צַעַד שֶׁלְּךָ", "👑 אַלּוּף, {n}! הַשָּׁלָב הֻשְׁלַם בְּהַצְלָחָה",
    "💎 כָּל הַכָּבוֹד, {n}! עוֹד שָׁלָב שֶׁל תּוֹרָה נִכְנַס לַלֵּב", "🔥 אֵיזֶה כֹּחַ, {n}! עָבַרְתָּ אֶת הַשָּׁלָב כְּמוֹ גִּבּוֹר"];
  var STAGE_SOFT = ["💪 סִיַּמְתָּ אֶת הַשָּׁלָב, {n}! בַּפַּעַם הַבָּאָה זֶה יֵלֵךְ עוֹד יוֹתֵר טוֹב",
    "🌱 הַשָּׁלָב נִגְמַר – וְכָל מָה שֶׁלָּמַדְתָּ נִשְׁאָר אִתְּךָ, {n}!"];
  var END_TOP = ["🏆 מֻשְׁלָם! אַתָּה תַּלְמִיד חָכָם אֲמִתִּי", "👑 וָאוּ! כִּמְעַט בְּלִי טָעֻיּוֹת – פָּשׁוּט מַדְהִים",
    "💎 אַלּוּף הָאַלּוּפִים! יָדַעְתָּ אֶת הַחֹמֶר עַל בֻּרְיוֹ", "🚀 הֶשֵּׂג עָנָק! אֶפְשָׁר לִהְיוֹת גֵּאִים בְּךָ"];
  var END_GOOD = ["🌟 עֲבוֹדָה נֶהְדֶּרֶת! רוֹאִים שֶׁלָּמַדְתָּ בֶּאֱמֶת", "🎯 יָפֶה מְאוֹד! עוֹד קְצָת וְאַתָּה מֻשְׁלָם",
    "💪 כֹּל הַכָּבוֹד! הִשְׁקַעְתָּ וְהִצְלַחְתָּ"];
  var END_TRY = ["💪 סִיַּמְתָּ אֶת כָּל הַמִּשְׂחָק – זֶה כְּבָר הֶשֵּׂג גָּדוֹל!", "🌱 כָּל הַכָּבוֹד שֶׁהִתְמַדְתָּ עַד הַסּוֹף! בַּסִּבּוּב הַבָּא תִּשְׁבֹּר שִׂיא"];
  var OOPS = ["לֹא בְּדִיּוּק, {n}... 🤔", "כִּמְעַט, {n}! 🌱", "נַסֵּה שׁוּב, {n} 💡", "הַשְּׁאֵלָה הַזֹּאת קְצָת מְאַתְגֶּרֶת 🧩"];
  var LOVE_BAD = ["גַּם כְּשֶׁטּוֹעִים – לוֹמְדִים! הַשֵּׁם אוֹהֵב אוֹתְךָ 💛",
    "הַשֵּׁם רוֹאֶה אֶת הַמַּאֲמָץ שֶׁלְּךָ – וְהוּא שָׂמֵחַ בּוֹ 💛",
    "גַּם חֲכָמִים גְּדוֹלִים לָמְדוּ מִטָּעֻיּוֹת 📚",
    "הַשֵּׁם לֹא מְחַכֶּה שֶׁנִּהְיֶה מֻשְׁלָמִים – הוּא שָׂמֵחַ שֶׁאֲנַחְנוּ מִשְׁתַּדְּלִים 🤍",
    "כָּל טָעוּת הִיא צַעַד לְהַצְלָחָה. מַמְשִׁיכִים! 🌱"];
  /* מַחְמָאוֹת הַמִּשְׁתַּמֵּשׁ (8.11.2026) עִם הַקְלָטָה בְּקוֹל גֶּבֶר (Gemini TTS, קוֹל Iapetus, torah-game/parasha-games-server/tts_praise.py).
     רַק בְּמִשְׂחֲקֵי הַפָּרָשָׁה (parasha-games/, apps/), מֵהַתְּשׁוּבָה הַשְּׁלִישִׁית. כְּתוֹבוֹת הַקּוֹל מְפֹרָשׁוֹת – kol/offload.py מַחְלִיף אוֹתָן לְכְתוֹבֶת מְלֵאָה. */
  var PRAISE = [
    "כַּמָּה נַחַת רוּחַ עָשִׂיתָ עַכְשָׁו לְהַשֵּׁם עִם הַתְּשׁוּבָה הַזֹּאת! 😊",
    "הַקָּדוֹשׁ בָּרוּךְ הוּא כָּל כָּךְ שָׂמֵחַ לִשְׁמֹעַ אוֹתְךָ לוֹמֵד וּמֵבִין אֶת הַתּוֹרָה שֶׁלּוֹ! 💖",
    "אֵיזֶה חִיּוּךְ וְשִׂמְחָה הֵבֵאתָ עַכְשָׁו לְאָבִינוּ שֶׁבַּשָּׁמַיִם! 😊",
    "כַּמָּה שֶׁהַשֵּׁם אוֹהֵב אוֹתְךָ וְאֶת הַתּוֹרָה הַטְּהוֹרָה שֶׁיּוֹצֵאת מֵהַפֶּה שֶׁלְּךָ! 💗",
    "אַשְׁרֶיךָ! הַתְּשׁוּבָה שֶׁלְּךָ עוֹלָה יָשָׁר וּמְשַׂמַּחַת אֶת בּוֹרֵא עוֹלָם! ✨",
    "אֵיזֶה יֹפִי – מַמָּשׁ רוֹאִים כַּמָּה הַמִּלִּים שֶׁל הַתּוֹרָה מְתוּקוֹת מִדְּבַשׁ אֶצְלְךָ! 🍯",
    "אֵיזֶה תַּעֲנוּג לִשְׁמֹעַ אוֹתְךָ! כַּמָּה כֵּיף וּמְשַׂמֵּחַ לִלְמֹד אֶת פָּרָשַׁת הַשָּׁבוּעַ! 🎉",
    "הַתְּשׁוּבָה הַנְּכוֹנָה הַזֹּאת מַמָּשׁ מְאִירָה אֶת כָּל הַכִּתָּה בְּאוֹר שֶׁל תּוֹרָה! 💡",
    "זָכִיתָ לְהָבִין בְּדִיּוּק אֶת הַמֶּסֶר הַנִּפְלָא שֶׁהַשֵּׁם רָצָה לְלַמֵּד אוֹתָנוּ בַּפָּרָשָׁה! 🌟",
    "דִּבְרֵי הַתּוֹרָה שֶׁלְּךָ נִשְׁמָעִים כָּל כָּךְ יָפֶה וּמְאִירִים אֶת הַלֵּב! 💛",
    "הַשֵּׁם נָתַן לְךָ שֵׂכֶל וּבִינָה, וְאֵיזֶה יֹפִי אַתָּה מִשְׁתַּמֵּשׁ בָּהֶם לַתּוֹרָה שֶׁלּוֹ! 🧠",
    "בְּדִיּוּק בִּשְׁבִיל מִלִּים קְדוֹשׁוֹת וּמְאִירוֹת כָּאֵלֶּה קִבַּלְנוּ אֶת כֹּחַ הַדִּבּוּר! 🗣️",
    "אֵיזוֹ נְשָׁמָה טְהוֹרָה – מַרְגִּישִׁים שֶׁהַתְּשׁוּבָה שֶׁלְּךָ מַגִּיעָה יָשָׁר מֵהַלֵּב! 💖",
    "רוֹאִים שֶׁהִשְׁקַעְתָּ מַחֲשָׁבָה, וְזֶה בְּדִיּוּק מָה שֶׁהַשֵּׁם כָּל כָּךְ אוֹהֵב לִרְאוֹת! 💪",
    "תְּשׁוּבָה שֶׁל תַּלְמִיד חָכָם אֲמִתִּי שֶׁמְּחֻבָּר לַתּוֹרָה שֶׁל הַשֵּׁם! 📚",
    "מָתוֹק מִדְּבַשׁ – תַּעֲנוּג לְהַשֵּׁם וּלְכֻלָּנוּ! 🍯",
    "אַשְׁרֶיךָ! עָשִׂיתָ עַכְשָׁו קִדּוּשׁ הַשֵּׁם בַּכִּתָּה! ✨",
    "תְּשׁוּבָה קוֹלַעַת – רוֹאִים שֶׁהַתּוֹרָה אֲהוּבָה וִיקָרָה עָלֶיךָ! 🎯",
    "נִפְלָא בְּיוֹתֵר! הַשֵּׁם בֶּטַח גֵּאֶה בַּבֵּן שֶׁלּוֹ עַכְשָׁו! 👑",
    "אַשְׁרֵי הַיֶּלֶד שֶׁמְּשַׂמֵּחַ אֶת הַבּוֹרֵא בְּעוֹד דִּבְרֵי תּוֹרָה חַיִּים! 🌱",
    "אֵיזוֹ נַחַת רוּחַ עָשִׂיתָ עַכְשָׁו לְהַשֵּׁם יִתְבָּרַךְ! 😊",
    "הַתְּשׁוּבָה הַזֹּאת הֵאִירָה אֶת הַנְּשָׁמָה הַטְּהוֹרָה שֶׁלְּךָ! ✨",
    "רוֹאִים בְּחוּשׁ כַּמָּה אַתָּה אוֹהֵב אֶת הַתּוֹרָה הַקְּדוֹשָׁה! 📖",
    "אַשְׁרֶיךָ, הַקָּדוֹשׁ בָּרוּךְ הוּא שָׂמֵחַ בְּךָ וּבַלִּמּוּד שֶׁלְּךָ בָּרֶגַע הַזֶּה! 💖",
    "כַּמָּה מְתִיקוּת יֵשׁ בְּדִבְרֵי הַתּוֹרָה שֶׁיָּצְאוּ מֵהַפֶּה שֶׁלְּךָ! 🍯",
    "אֵיזֶה יֹפִי, חִבַּרְתָּ אֶת כֻּלָּנוּ בְּאַהֲבָה לְפָרָשַׁת הַשָּׁבוּעַ! 🤝",
    "רוֹאִים שֶׁהַתְּשׁוּבָה הַזֹּאת הִגִּיעָה יָשָׁר מֵעֹמֶק הַלֵּב הַיְּהוּדִי שֶׁלְּךָ! 💗",
    "זָכִיתָ לְשַׂמֵּחַ אֶת הַבּוֹרֵא בַּתּוֹרָה שֶׁלָּמַדְתָּ! 🌟",
    "אֵיזֶה עֹנֶג וְשִׂמְחָה לִשְׁמֹעַ אוֹתְךָ עוֹנֶה מִתּוֹךְ קְדֻשָּׁה כָּזֹאת! ✨",
    "הַשֵּׁם יִתְבָּרַךְ מִתְפָּאֵר בְּךָ וּבַחֵשֶׁק שֶׁלְּךָ לַתּוֹרָה! 👑",
    "הַתְּשׁוּבָה הַזֹּאת מַרְאָה כַּמָּה הַקְּדֻשָּׁה קְרוֹבָה וַאֲהוּבָה עָלֶיךָ! 💎",
    "הֵבֵאתָ עַכְשָׁו אוֹר וּבְרָכָה עֲצוּמָה לְכָל הַכִּתָּה! 💡",
    "מַמָּשׁ שׁוֹמְעִים אֶת הַנִּגּוּן וְהָאַהֲבָה שֶׁל הַתּוֹרָה בַּקּוֹל שֶׁלְּךָ! 🎶",
    "אֵיזֶה גִּבּוֹר שֶׁל הַשֵּׁם – עָמַלְתָּ, זָכַרְתָּ וְעָנִיתָ נִפְלָא! 💪",
    "עָשִׂיתָ קִדּוּשׁ הַשֵּׁם אֲמִתִּי בַּתְּשׁוּבָה הַמְּדֻיֶּקֶת הַזֹּאת! 🎯",
    "הַשִּׂמְחָה שֶׁלְּךָ בַּלִּמּוּד עוֹשָׂה שִׂמְחָה גְּדוֹלָה בְּכָל הָעוֹלָמוֹת! 🌍",
    "זָכִיתָ לִטְעֹם אֶת הַמְּתִיקוּת הָאֲמִתִּית שֶׁל דִּבְרֵי הַשֵּׁם! 🍯",
    "הַלֵּב שֶׁלְּךָ מָלֵא בְּיִרְאַת שָׁמַיִם וּבְאַהֲבַת תּוֹרָה – אַשְׁרֶיךָ! 💖",
    "הַקָּדוֹשׁ בָּרוּךְ הוּא אוֹהֵב אוֹתְךָ מְאוֹד עַל הַהַשְׁקָעָה וְהַחֵשֶׁק הַזֶּה! 💗",
    "הוֹסַפְתָּ עַכְשָׁו עוֹד יַהֲלוֹם מֵאִיר בַּכֶּתֶר שֶׁל מֶלֶךְ מַלְכֵי הַמְּלָכִים! 💎"];
  var PRAISE_AUDIO = ["audio/praise01.mp3", "audio/praise02.mp3", "audio/praise03.mp3", "audio/praise04.mp3", "audio/praise05.mp3", "audio/praise06.mp3", "audio/praise07.mp3", "audio/praise08.mp3", "audio/praise09.mp3", "audio/praise10.mp3", "audio/praise11.mp3", "audio/praise12.mp3", "audio/praise13.mp3", "audio/praise14.mp3", "audio/praise15.mp3", "audio/praise16.mp3", "audio/praise17.mp3", "audio/praise18.mp3", "audio/praise19.mp3", "audio/praise20.mp3", "audio/praise21.mp3", "audio/praise22.mp3", "audio/praise23.mp3", "audio/praise24.mp3", "audio/praise25.mp3", "audio/praise26.mp3", "audio/praise27.mp3", "audio/praise28.mp3", "audio/praise29.mp3", "audio/praise30.mp3", "audio/praise31.mp3", "audio/praise32.mp3", "audio/praise33.mp3", "audio/praise34.mp3", "audio/praise35.mp3", "audio/praise36.mp3", "audio/praise37.mp3", "audio/praise38.mp3", "audio/praise39.mp3", "audio/praise40.mp3"];
  var PARASHA_PAGE = /\/(parasha-games|apps|games)\//.test(location.pathname);
  var BADGES = [{ min: 0, e: "🌱", n: "מַתְחִיל" }, { min: 50, e: "🥉", n: "לוֹמֵד מַתְמִיד" }, { min: 200, e: "🥈", n: "לוֹמֵד מְצֻיָּן" },
    { min: 500, e: "🥇", n: "חָכָם צָעִיר" }, { min: 1000, e: "💎", n: "תַּלְמִיד חָכָם" }, { min: 2500, e: "👑", n: "אַלּוּף הַפָּרָשָׁה" }];
  function badge(p) { var c = BADGES[0], nx = null; for (var i = 0; i < BADGES.length; i++) { if (p >= BADGES[i].min) c = BADGES[i]; else { nx = BADGES[i]; break; } } return { c: c, nx: nx }; }

  /* ---------- מצב ---------- */
  var G = { id: "", title: "" }, R = { pts: 0, right: 0, streak: 0, answered: 0, ended: false, started: false }, base = null, prevBest = 0;
  function total() { return base == null ? R.pts : base - prevBest + Math.max(prevBest, R.pts); }

  /* ---------- עיצוב ---------- */
  var CSS = "#ktBar{position:fixed;top:8px;left:8px;z-index:9990;display:flex;gap:6px;align-items:center;font-family:Rubik,'Segoe UI',Arial,sans-serif;direction:rtl}" +
    "#ktBar>*{background:rgba(255,255,255,.95);border:0;border-radius:999px;padding:5px 11px;font:inherit;font-size:14px;font-weight:700;color:#4b32c3;box-shadow:0 2px 8px rgba(0,0,0,.18);cursor:pointer;min-height:32px;line-height:22px}" +
    "#ktBar #ktPts{color:#b7791f;cursor:default}#ktBar #ktMe{max-width:34vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
    "#ktToast{position:fixed;left:50%;top:54px;transform:translateX(-50%) scale(.9);z-index:9991;max-width:min(92vw,520px);padding:12px 18px;border-radius:18px;font-family:Rubik,'Segoe UI',Arial,sans-serif;text-align:center;line-height:1.55;font-size:17px;box-shadow:0 8px 26px rgba(0,0,0,.22);opacity:0;pointer-events:none;transition:opacity .25s,transform .25s;direction:rtl}" +
    "#ktToast.on{opacity:1;transform:translateX(-50%) scale(1)}#ktToast.ok{background:#e3f8ec;color:#145c38;border:2px solid #7ed3a4}#ktToast.bad{background:#fff6d8;color:#7a5a00;border:2px solid #f3cf63}" +
    "#ktToast b{display:block;font-size:1.12em}#ktToast small{display:block;font-size:.88em;margin-top:2px}#ktToast .st{display:inline-block;margin-top:4px;background:#ff9800;color:#fff;border-radius:20px;padding:1px 10px;font-size:.8em;font-weight:800}" +
    ".ktOv{position:fixed;inset:0;z-index:9995;background:rgba(30,20,60,.55);display:none;align-items:flex-start;justify-content:center;padding:16px;overflow:auto;direction:rtl}" +
    ".ktOv.on{display:flex}.ktOv .rb{background:#fff;border-radius:24px;max-width:500px;width:100%;padding:22px 18px;font-family:Rubik,'Segoe UI',Arial,sans-serif;color:#2b2340;line-height:1.65;margin-top:24px;text-align:center;box-shadow:0 10px 40px rgba(60,40,120,.25)}" +
    ".ktOv h2{margin:0 0 6px;font-size:1.5em}.ktOv h3{margin:14px 0 4px;font-size:1.05em;text-align:right}.ktOv .sub{color:#6b6385;margin:0 0 12px}" +
    ".ktOv label{display:block;text-align:right;font-weight:700;margin:10px 0 4px}.ktOv input,.ktOv select{width:100%;box-sizing:border-box;font:inherit;font-size:1.05em;padding:9px 13px;border:2px solid #cfc3ff;border-radius:14px;outline:none;background:#fff}" +
    ".ktOv .rr{display:flex;gap:10px}.ktOv .rr>div{flex:1}.ktOv .go{margin-top:16px;width:100%;border:0;border-radius:16px;padding:12px;font:inherit;font-size:1.15em;font-weight:800;color:#fff;cursor:pointer;background:linear-gradient(120deg,#ff9a3c,#ff5e7e 55%,#7b5cff)}" +
    ".ktOv .lnk{margin-top:8px;background:none;border:0;color:#6b6385;font:inherit;text-decoration:underline;cursor:pointer}.ktOv .msg{color:#c0392b;font-weight:700;min-height:1.3em}.ktOv .note{font-size:.86em;color:#6b6385;margin-top:10px}" +
    ".ktOv ol{margin:0;padding-inline-start:26px;text-align:right}.ktOv li{padding:3px 0;border-bottom:1px dashed #eee}.ktOv li.me{background:#fff6c2;font-weight:800;border-radius:8px}.ktOv li .p{float:left;font-weight:800;color:#7b5cff}.ktOv li .c{color:#6b6385;font-size:.85em}" +
    ".ktOv .big{font-size:2em;font-weight:900;color:#b7791f;margin:4px 0}.ktOv .row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:14px}.ktOv .row a,.ktOv .row button{border:0;border-radius:14px;padding:10px 18px;font:inherit;font-weight:800;color:#fff;background:#7b5cff;cursor:pointer;text-decoration:none}.ktOv .row .alt{background:#efeaff;color:#4b32c3}" +
    "#ktToast.stage{background:linear-gradient(135deg,#fff4c2,#ffe1f1 55%,#e6dcff);color:#4a2380;border:3px solid #f5b300;font-size:20px;padding:16px 22px}" +
    "#ktToast.stage.on{animation:ktBounce .6s ease-out}@keyframes ktBounce{0%{transform:translateX(-50%) scale(.5)}60%{transform:translateX(-50%) scale(1.12)}100%{transform:translateX(-50%) scale(1)}}" +
    ".ktOv .cele{font-size:2.1em;margin:2px 0 6px;letter-spacing:4px}.ktOv .cele span{display:inline-block;animation:ktJump 1.1s ease-in-out infinite}" +
    ".ktOv .cele span:nth-child(2){animation-delay:.15s}.ktOv .cele span:nth-child(3){animation-delay:.3s}.ktOv .cele span:nth-child(4){animation-delay:.45s}.ktOv .cele span:nth-child(5){animation-delay:.6s}" +
    "@keyframes ktJump{0%,100%{transform:translateY(0) rotate(0)}40%{transform:translateY(-12px) rotate(-8deg)}70%{transform:translateY(0) rotate(6deg)}}" +
    ".ktOv .praise{font-size:1.18em;font-weight:800;color:#5a2a82;background:linear-gradient(135deg,#fff4c2,#ffe1f1);border-radius:16px;padding:10px 12px;margin:8px 0}" +
    "@media (max-width:520px){#ktBar>*{font-size:12px;padding:4px 9px;min-height:28px}#ktToast{font-size:15px;top:46px}#ktToast.stage{font-size:17px}}";

  var REG_HTML = '<div class="rb"><h2>👋 שָׁלוֹם וּבְרוּכִים הַבָּאִים!</h2><p class="sub">לִפְנֵי שֶׁמַּתְחִילִים – מִי אַתֶּם?</p>' +
    '<label for="ktName">הַשֵּׁם שֶׁלִּי</label><input id="ktName" maxlength="30" autocomplete="off" placeholder="שֵׁם פְּרָטִי וְשֵׁם מִשְׁפָּחָה">' +
    '<label for="ktSchool">בֵּית הַסֵּפֶר</label><input id="ktSchool" maxlength="40" autocomplete="off" placeholder="שֵׁם בֵּית הַסֵּפֶר וְהָעִיר">' +
    '<div class="rr"><div><label for="ktGrade">כִּתָּה</label><select id="ktGrade"><option value="">— בַּחֲרוּ —</option>' +
    '<option value="a">א׳</option><option value="b">ב׳</option><option value="c">ג׳</option><option value="d">ד׳</option><option value="e">ה׳</option><option value="f">ו׳</option><option value="g">ז׳</option><option value="h">ח׳</option></select></div>' +
    '<div><label for="ktNum">מִסְפַּר כִּתָּה</label><input id="ktNum" maxlength="3" inputmode="numeric" autocomplete="off" placeholder="לְמָשָׁל 2"></div></div>' +
    '<div class="msg" id="ktMsg"></div><button class="go" id="ktGo">✅ נִרְשָׁמִים וּמַתְחִילִים</button>' +
    '<button class="lnk" id="ktClose" style="display:none">סְגִירָה</button>' +
    '<p class="note">✍️ הַשֵּׁם – חוֹבָה. כִּתָּה וּבֵית סֵפֶר – מְאוֹד כְּדַאי: רַק כָּךְ נִכְנָסִים לְלוּחַ הַמְּצֻיָּנִים.</p>' +
    '<p class="note">💡 אוֹתוֹ שֵׁם, כִּתָּה וּבֵית סֵפֶר בְּכָל מַחְשֵׁב – וְכָל הַנְּקֻדּוֹת אִתְּכֶם.</p></div>';

  function $(id) { return document.getElementById(id); }
  function build() {
    document.head.appendChild(el("style", {}, CSS));
    var bar = el("div", { id: "ktBar" });
    bar.innerHTML = '<button id="ktMe" type="button" title="לְהַחְלִיף שֵׁם / כִּתָּה"></button><span id="ktPts" title="הַנְּקֻדּוֹת שֶׁלְּךָ בְּמִשְׂחֲקֵי הַפָּרָשָׁה">⭐ 0</span>' +
      '<button id="ktLb" type="button" title="לוּחַ הַמְּצֻיָּנִים">🏆</button><button id="ktMute" type="button" title="צְלִילִים"></button>';
    document.body.appendChild(bar);
    document.body.appendChild(el("div", { id: "ktToast", role: "status", "aria-live": "polite" }));
    document.body.appendChild(el("div", { id: "ktReg", class: "ktOv", role: "dialog", "aria-modal": "true" }, REG_HTML));
    document.body.appendChild(el("div", { id: "ktEnd", class: "ktOv", role: "dialog", "aria-modal": "true" }, '<div class="rb" id="ktEndBox"></div>'));
    $("ktMe").onclick = openReg; $("ktLb").onclick = function () { openBoard(false); };
    $("ktMute").onclick = function () { put("hq-mute", muted() ? "0" : "1"); drawBar(); };
    $("ktGo").onclick = saveReg; $("ktClose").onclick = function () { $("ktReg").classList.remove("on"); };
    ["ktName", "ktSchool", "ktNum"].forEach(function (id) { $(id).addEventListener("keydown", function (e) { if (e.key === "Enter") saveReg(); }); });
    $("ktEnd").addEventListener("click", function (e) { if (e.target === $("ktEnd")) $("ktEnd").classList.remove("on"); });
    drawBar();
  }
  function drawBar() {
    var m = me();
    $("ktMe").textContent = m.name ? "👤 " + m.name + " ✏️" : "👤 הַרְשָׁמָה";
    $("ktPts").textContent = "⭐ " + total();
    $("ktMute").textContent = muted() ? "🔇" : "🔊";
  }
  function gradeOf(cls) { var h = String(cls || "").replace(/[^א-ת]/g, "").charAt(0); for (var k in GR) if (GR[k] === h) return k; return ""; }
  function openReg() {
    var m = me();
    $("ktName").value = m.name || ""; $("ktSchool").value = m.school || "";
    $("ktGrade").value = m.grade || gradeOf(m.cls); $("ktNum").value = (String(m.cls || "").match(/\d+/) || [""])[0];
    $("ktClose").style.display = m.name ? "" : "none"; $("ktMsg").textContent = "";
    $("ktReg").classList.add("on");
    setTimeout(function () { $("ktName").focus(); }, 50);
  }
  function saveReg() {
    var n = $("ktName").value.trim(), s = $("ktSchool").value.trim(), gr = $("ktGrade").value, num = $("ktNum").value.replace(/\D/g, "");
    if (!n) { $("ktMsg").textContent = "✍️ כִּתְבוּ אֶת הַשֵּׁם"; $("ktName").focus(); return; }
    var cls = gr ? GR[gr] + "׳" + (num ? " " + num : "") : "";
    put("hq-me", JSON.stringify({ name: n, cls: cls, school: s, grade: gr }));
    $("ktReg").classList.remove("on");
    tone([660], 0.08);
    fetchBase(); drawBar();
  }
  function fetchBase() {
    var m = me(); base = null; prevBest = 0;
    if (!API_URL || !real(m) || !G.id) return;
    fetch(API_URL + "?action=me&name=" + encodeURIComponent(m.name) + "&cls=" + encodeURIComponent(m.cls) + "&school=" + encodeURIComponent(m.school))
      .then(function (r) { return r.json(); })
      .then(function (d) { if (d && d.ok) { base = Number(d.points) || 0; prevBest = Number((d.games || {})[G.id]) || 0; drawBar(); } })
      .catch(function () {});
  }
  var toastT = null;
  function toast(cls, html, ms) {
    var t = $("ktToast"); if (!t) return;
    t.className = cls; t.innerHTML = html;
    void t.offsetWidth; t.classList.add("on");
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove("on"); },   // מַחְמָאָה אֲרֻכָּה נִשְׁאֶרֶת עַד שֶׁהַקּוֹל גּוֹמֵר
      ms || Math.max(2600, Math.min(6000, t.textContent.replace(/[֑-ׇ]/g, "").length * 70)));
  }
  function newRunIfEnded() { if (R.ended) R = { pts: 0, right: 0, streak: 0, answered: 0, ended: false, started: false }; }
  function ping(stage) {
    var m = me(); if (!API_URL || !real(m) || !G.id) return;
    fetch(API_URL, { method: "POST", headers: { "Content-Type": "text/plain" },
      body: JSON.stringify({ action: "progress", name: m.name, cls: m.cls, school: m.school, game: G.id, stage: stage }) }).catch(function () {});
  }

  /* ---------- ה-API למשחק ---------- */
  function ok(n, key, p) {   // p (לֹא חוֹבָה, 25.12.2026): נְקֻדּוֹת מְדֻיָּקוֹת בִּמְקוֹם 10, לְמָשָׁל 5 עַל נִסָּיוֹן שֵׁנִי
       // key (לֹא חוֹבָה): מַזְהֶה הַשְּׁאֵלָה – שְׁאֵלָה שֶׁכְּבָר נַעַנְתָה נָכוֹן בַּסִּבּוּב לֹא נוֹתֶנֶת שׁוּב נְקֻדּוֹת (חֲזָרָה עַל שִׁעוּר)
    newRunIfEnded();
    if (!R.started) { R.started = true; ping("start"); }
    n = Math.max(1, Math.round(Number(n) || 1));
    if (key != null) { R.seen = R.seen || {}; if (R.seen[key]) n = 0; else R.seen[key] = 1; }
    var add = p == null ? PER_RIGHT * n : n ? Math.max(0, Math.round(Number(p) || 0)) : 0;
    R.pts += add; if (n) R.right++; R.answered++; R.streak++; S.right++;
    if (G.quiet) { drawBar(); return; }   // quiet (27.11.2026, מִשְׂחֲקֵי סֵדֶר הַתְּמוּנוֹת): נְקֻדּוֹת בִּלְבַד – לַמִּשְׂחָק יֵשׁ מַחְמָאוֹת וּצְלִילִים מִשֶּׁלּוֹ
    soundStreak(R.streak);
    var head = R.answered < FB_OK.length ? FB_OK[R.answered] : draw("ok10", FB_OK_10);
    if (G.praise && G.praise.tiers) {   // מַחְמָאוֹת שֶׁל סִדְרָה (מִשְׂחֲקֵי הַשַּׁ"ס, 8.11): עוֹלוֹת לְפִי כָּל הַתְּשׁוּבוֹת הַנְּכוֹנוֹת שֶׁל הַיֶּלֶד בְּכָל הַמִּשְׂחָקִים
      var cnt = (Number(get("kt-right")) || 0) + 1; put("kt-right", String(cnt));
      var eff = Math.max(cnt, Math.floor(total() / PER_RIGHT)), at = G.praise.at || [0], t = 0;
      for (var i = 0; i < at.length; i++) if (eff >= at[i]) t = i;
      t = Math.min(t, G.praise.tiers.length - 1);
      head = draw("pr" + t, G.praise.tiers[t]);
      if (G.praise.audio && !muted()) {   // הַקְלָטָה שֶׁל הַמַּחְמָאָה (Gemini TTS): <audio>p<מַדְרֵגָה>-<מִסְפָּר>.mp3
        try { if (G.voice) G.voice.pause(); G.voice = new Audio(G.praise.audio + "p" + t + "-" + G.praise.tiers[t].indexOf(head) + ".mp3"); G.voice.play().catch(function () {}); } catch (e) {}
      }
    }
    var love = draw("love", loves());
    if (!(G.praise && G.praise.tiers) && PARASHA_PAGE && R.answered >= 3) {   // מַחְמָאוֹת הַמִּשְׁתַּמֵּשׁ + הַקְלָטָה
      var pi = PRAISE.indexOf(draw("praise", PRAISE));
      head = PRAISE[pi]; love = "";
      if (!muted()) { try { if (G.voice) G.voice.pause(); G.voice = new Audio(PRAISE_AUDIO[pi]); G.voice.play().catch(function () {}); } catch (e) {} }
    }
    toast("ok", "<b>" + nm(head) + "</b>" + (love ? "<small>" + love + "</small>" : "") +
      (R.streak >= 3 ? '<span class="st">🔥 ' + R.streak + " בָּרֶצֶף!</span>" : "") + (add ? ' <span class="st" style="background:#7b5cff">+' + add + "</span>" : ""));
    drawBar();
  }
  function bad() {
    newRunIfEnded();
    if (!R.started) { R.started = true; ping("start"); }
    R.answered++; R.streak = 0; S.bad++;
    if (G.quiet) return;
    soundBad();
    toast("bad", "<b>" + nm(draw("oops", OOPS)) + "</b><small>" + draw("lovebad", LOVE_BAD) + "</small>", 2400);
  }
  /* סוֹף שָׁלָב (29.11.2026, הַמִּשְׁתַּמֵּשׁ: "שֶׁמְּסַיְּמִים שָׁלָב צְלִיל יוֹתֵר גָּדוֹל וּמְיֻחָד"): KT.stage() – תְּרוּעָה, קוֹנְפֶטִי וּמַחְמָאָה.
     מִשְׂחָק יָשָׁן שֶׁלֹּא קוֹרֵא לָהּ: hookStages() עוֹטֶפֶת אֶת פּוּנְקְצִיּוֹת סוֹף הַשָּׁלָב הַמֻּכָּרוֹת שֶׁלּוֹ (showLessonSummary …). */
  var S = { right: 0, bad: 0, t: 0 };
  function stage(label) {
    var now = Date.now();
    if (R.ended || now - S.t < 2500) return;   // אוֹתוֹ שָׁלָב שֶׁנִּקְרָא פַּעֲמַיִם
    S.t = now;
    var good = S.right > 0 && S.right >= S.bad; S.right = S.bad = 0;
    if (good) { if (!G.quiet) soundStage(); burst(innerWidth / 2, innerHeight * 0.32, 130, 8.5, "conf"); }
    else if (!G.quiet) bell([523, 659, 784], 0.12, 0.16);
    if (!G.quiet || good) toast("stage", "<b>" + nm(draw(good ? "stg" : "stgs", good ? STAGE_OK : STAGE_SOFT)) + "</b>" +
      (label ? "<small>" + esc(label) + "</small>" : ""), 3800);
  }
  var STAGE_FN = ["showLessonSummary", "showLessonResult", "showLessonComplete", "screenLessonSummary", "showMissionComplete",
    "showLevelComplete", "levelComplete", "completeLevel", "endLevel", "showStageComplete", "stageComplete"];
  var GAME_SND = ["playSound", "playVictorySound", "playCompleteSound", "soundWin", "playWin", "playComplete", "playFinishSound", "playGenComplete"];
  function hookStages() {
    STAGE_FN.forEach(function (fn) {
      var orig = window[fn];
      if (typeof orig !== "function" || orig.ktHooked) return;
      var w = function () {   // צְלִיל הַסִּיּוּם שֶׁל הַמִּשְׂחָק עַצְמוֹ מֻשְׁתָּק בִּזְמַן הַקְּרִיאָה – כְּדֵי שֶׁלֹּא יִתְנַגְּשׁוּ שְׁתֵּי מַנְגִּינוֹת
        var saved = {};
        GAME_SND.forEach(function (s) { if (typeof window[s] === "function") { saved[s] = window[s]; window[s] = function () {}; } });
        try { return orig.apply(this, arguments); }
        finally { for (var s in saved) window[s] = saved[s]; stage(); }
      };
      w.ktHooked = true;
      try { window[fn] = w; } catch (e) {}
    });
  }
  function loves() { return (G.praise && G.praise.love) || LOVE_OK; }   // praise.love: מִשְׁפְּטֵי אַהֲבַת ה' שֶׁל סִדְרָה שֶׁאֵינָהּ עַל הַפָּרָשָׁה
  function praiseEnd() {
    var acc = R.answered ? R.right / R.answered : 1;
    return draw(acc >= 0.9 ? "e1" : acc >= 0.6 ? "e2" : "e3", acc >= 0.9 ? END_TOP : acc >= 0.6 ? END_GOOD : END_TRY);
  }
  function li(r, v, mine) {
    return '<li class="' + (mine ? "me" : "") + '"><span class="p">' + v + "</span>" + esc(r.name || r.cls) + ' <span class="c">' +
      esc(r.name ? [r.cls, r.school].filter(Boolean).join(", ") : r.school + " · " + r.students + " תַּלְמִידִים") + "</span></li>";
  }
  function fill(id, url, row) {
    var o = $(id); if (!o) return;
    o.innerHTML = "<li>טוֹעֵן…</li>";
    fetch(url).then(function (r) { return r.json(); }).then(function (d) {
      o.innerHTML = (d.top || []).map(row).join("") || "<li>עוֹד אֵין כָּאן אַף אֶחָד – אוּלַי אַתֶּם הָרִאשׁוֹנִים? 🙂</li>";
    }).catch(function () { o.innerHTML = "<li>לֹא נִטְעַן כָּרֶגַע</li>"; });
  }
  function boards() {
    var m = me(), isMe = function (r) { return real(m) && nk(r.name) === nk(m.name) && nk(r.cls) === nk(m.cls) && nk(r.school) === nk(m.school); };
    if (G.id) fill("ktBGame", API_URL + "?action=board&limit=10&game=" + encodeURIComponent(G.id), function (r) { return li(r, r.score, isMe(r)); });
    var gr = group();
    if (gr) fill("ktBGrp", API_URL + "?action=points&limit=10&games=" + encodeURIComponent(gr.games.split(" ").join(",")), function (r) { return li(r, r.points, isMe(r)); });
    fill("ktBAll", API_URL + "?action=points&limit=10", function (r) { return li(r, r.points, isMe(r)); });
    fill("ktBCls", API_URL + "?action=classes&limit=10", function (r) { return li(r, r.avg, real(m) && nk(r.cls) === nk(m.cls) && nk(r.school) === nk(m.school)); });
  }
  function openBoard(isEnd, sendMsg) {
    var m = me(), tp = total(), b = badge(tp), h = "";
    if (isEnd) {
      h += '<div class="cele"><span>🎉</span><span>⭐</span><span>🏆</span><span>⭐</span><span>🎉</span></div>' +
        "<h2>" + (m.name ? "כָּל הַכָּבוֹד, " + esc(m.name) + "!" : "כָּל הַכָּבוֹד!") + "</h2>" +
        '<div class="praise">' + praiseEnd() + "<br><small>" + draw("love", loves()) + "</small></div>" +
        '<div class="big">⭐ ' + R.pts + " נְקֻדּוֹת</div>" +
        '<p class="sub">' + R.right + " תְּשׁוּבוֹת נְכוֹנוֹת בַּמִּשְׂחָק" + (G.title ? " \"" + esc(G.title) + "\"" : "") + "</p>" +
        '<p class="sub" id="ktSend">' + (sendMsg || "") + "</p>";
    } else h += "<h2>🏆 לוּחַ הַמְּצֻיָּנִים</h2>";
    if (real(m)) h += '<p class="sub">' + b.c.e + " הַדַּרְגָּה שֶׁלְּךָ: <b>" + b.c.n + "</b> · ⭐ " + tp + " נְקֻדּוֹת בְּכָל הַמִּשְׂחָקִים" +
      (b.nx ? "<br>עוֹד " + (b.nx.min - tp) + " נְקֻדּוֹת לְדַרְגַּת " + b.nx.e + " " + b.nx.n : "") + "</p>";
    if (G.id) h += "<h3>🎯 בַּמִּשְׂחָק הַזֶּה</h3><ol id=\"ktBGame\"></ol>";
    var gr = group();
    if (gr) h += "<h3>" + gr.e + " הַכִּי הַרְבֵּה נְקֻדּוֹת – כָּל חִידוּנֵי " + gr.t + "</h3><ol id=\"ktBGrp\"></ol>";
    h += "<h3>⭐ הַכִּי הַרְבֵּה נְקֻדּוֹת – כָּל הַמִּשְׂחָקִים</h3><ol id=\"ktBAll\"></ol><h3>🏫 הַכִּתּוֹת הַמּוֹבִילוֹת</h3><ol id=\"ktBCls\"></ol>";
    h += '<div class="row">' + (isEnd ? '<button type="button" id="ktAgain">עוֹד פַּעַם 🔁</button>' : "") +
      (G.road ? '<a href="' + esc(G.road) + '">🏰 הַדֶּרֶךְ אֶל הָאַרְמוֹן</a>' : "") + '<a class="alt" target="_top" href="' + esc(G.home || (gr ? gr.home : HOME)) + '">' + esc(G.homeTxt || (gr ? gr.e + " לְכָל חִידוּנֵי " + gr.t : "🎲 לְכָל מִשְׂחֲקֵי הַפָּרָשָׁה")) + '</a><button type="button" class="alt" id="ktX">סְגִירָה</button></div>';
    $("ktEndBox").innerHTML = h;
    $("ktX").onclick = function () { $("ktEnd").classList.remove("on"); };
    if ($("ktAgain")) $("ktAgain").onclick = function () { $("ktEnd").classList.remove("on"); if (typeof G.again === "function") G.again(); };
    $("ktEnd").classList.add("on");
    boards();
  }
  function end(delay) {   // הַמָּסָךְ שֶׁל הַמִּשְׂחָק עַצְמוֹ נִרְאֶה רֶגַע, וְאָז נִפְתָּח הַלּוּחַ
    if (R.ended) return;
    var afterStage = Date.now() - S.t < 2500 ? 1500 : 0;   // הַשָּׁלָב הָאַחֲרוֹן נִגְמַר הָרֶגַע: קֹדֶם הַתְּרוּעָה שֶׁלּוֹ, אַחַר כָּךְ הַזִּקּוּקִים
    R.ended = true;
    setTimeout(endNow, (delay == null ? 1500 : delay) + afterStage);
  }
  function endNow() {
    var m = me();
    if (!G.quiet) { soundGrand(); soundFireworks(7); }   // סוֹף הַמִּבְחָן (29.11.2026): מַנְגִּינָה, זִקּוּקִים, קוֹנְפֶטִי וּמַחְמָאוֹת
    try { rain(170); fireworks(4500); } catch (e) {}
    ping("end");
    if (!real(m)) { openBoard(true, "✍️ כְּדֵי לְהִכָּנֵס לְלוּחַ הַמְּצֻיָּנִים – הוֹסִיפוּ כִּתָּה וּבֵית סֵפֶר (👤 לְמַעְלָה)."); return; }
    if (!R.pts) { openBoard(true, ""); return; }
    var pts = R.pts;
    put("ktp-" + G.id, "1");   // הַדֶּרֶךְ אֶל הָאַרְמוֹן (neviim-games/palace.html): מִשְׂחָק שֶׁהוּשְׁלַם, גַּם לְיֶלֶד בְּלִי רִשּׁוּם
    openBoard(true, "שׁוֹמֵר אֶת הַנְּקֻדּוֹת…");
    fetch(API_URL, { method: "POST", headers: { "Content-Type": "text/plain" },
      body: JSON.stringify({ name: m.name, cls: m.cls, school: m.school, game: G.id, score: pts, a: 0, b: 0, c: 0 }) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if ($("ktSend")) $("ktSend").textContent = d && d.ok ? "✅ " + pts + " הַנְּקֻדּוֹת נִשְׁמְרוּ!" : "לֹא הִצְלַחְנוּ לִשְׁמֹר כָּרֶגַע.";
        if (d && d.ok) { if (base != null && pts > prevBest) { base += pts - prevBest; prevBest = pts; } drawBar(); }
        boards();
      })
      .catch(function () { if ($("ktSend")) $("ktSend").textContent = "לֹא הִצְלַחְנוּ לִשְׁמֹר כָּרֶגַע – אֶפְשָׁר לְצַלֵּם אֶת הַמָּסָךְ."; });
  }
  function init(o) {
    G.id = String((o && o.id) || "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 40);
    G.title = (o && o.title) || document.title || "";
    G.again = o && o.again;
    G.home = o && o.home; G.homeTxt = o && o.homeTxt; G.road = o && o.road;
    G.quiet = !!(o && o.quiet);
    G.praise = o && o.praise;   // {at:[0,10,…], tiers:[[…],[…]]} – מַחְמָאוֹת מִשֶּׁלָּהּ, בִּמְקוֹם FB_OK (מִשְׂחֲקֵי הַשַּׁ"ס: shas-games/praise.js)   // משחק מחוץ לפרשה (כמו ketuvim/): לאן מוביל "לכל המשחקים"
    var go = function () { if (!$("ktBar")) build(); drawBar(); fetchBase(); if (!me().name) openReg(); };
    if (document.body) go(); else document.addEventListener("DOMContentLoaded", go);
    hookStages(); window.addEventListener("load", hookStages);   // פּוּנְקְצִיּוֹת שֶׁל סְקְרִיפְּט שֶׁנִּטְעַן אַחֲרֵי הַ-init
  }
  /* pts / save (6.12.2026, דפי העבודה "בלשי התנאים" ב-sfarim, דרך kt-bridge.js): נקודות מדויקות (לא רק כפולות של 10 –
     בדף העבודה רמז מוריד 2), ושמירה שקטה של הסבב בלי לפתוח את הלוח (כשעוברים לסיפור אחר באותו דף). לא משנה משחקים קיימים. */
  function pts(p) {
    newRunIfEnded();
    if (!R.started) { R.started = true; ping("start"); }
    p = Math.max(0, Math.round(Number(p) || 0)); if (!p) return;
    R.pts += p; R.right++; R.answered++; drawBar();
  }
  function save() {
    var m = me(); if (R.ended || !R.pts) return; R.ended = true;
    if (!API_URL || !real(m) || !G.id) return;
    var p = R.pts;
    fetch(API_URL, { method: "POST", headers: { "Content-Type": "text/plain" },
      body: JSON.stringify({ name: m.name, cls: m.cls, school: m.school, game: G.id, score: p, a: 0, b: 0, c: 0 }) })
      .then(function (r) { return r.json(); })
      .then(function (d) { if (d && d.ok && base != null && p > prevBest) { base += p - prevBest; prevBest = p; drawBar(); } })
      .catch(function () {});
  }
  window.KT = { init: init, ok: ok, pts: pts, save: save, bad: bad, end: end, stage: stage, openReg: openReg, grand: soundGrand, tone: tone, bell: bell,
    fireworks: function (ms) { soundFireworks(); rain(120); fireworks(ms || 3000); }, points: function () { return R.pts; }, api: API_URL,
    name: function () { return me().name || ""; } };   // name: לְמִלּוּי שְׂדֵה הַשֵּׁם שֶׁל מִשְׂחָק יָשָׁן (תְּעוּדָה)
})();
