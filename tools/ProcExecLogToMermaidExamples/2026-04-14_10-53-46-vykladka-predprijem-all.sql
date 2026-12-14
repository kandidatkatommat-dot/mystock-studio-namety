-- PROC EXEC log
-- Customer: EMG
-- Started: 2026-04-14 10:53:46

-- [2026-04-14 10:53:46] step 1
EXEC dbo.YAT_MENU_SELECTED
    @okno_typ = 100,
    @deviceID = N'100',
    @actionCode = N'ZB6_PR_VYKL',
    @menuCode = N'OK',
    @trace = 0
GO

-- ResultSet[0] (1 rows): 
--   100,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_SEZN" ScreenType = "100" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font15 vmch3&quot; style=&quot;font-size:15pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Vyber doklad&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="doklad_push" AllowSendNotPresentValues="1"><Column Code="doklad" Text="Doklad" Width="500"/><Column Code="spz" Text="Reg. značka vozidla" Width="90"/><Column Code="stav" Text="Stav" Width="90"/><Column Code="prij_datum_od" Text="Vykládka od" Width="300"/><Column Code="prij_datum_do" Text="Vykládka do" Width="300"/><Column Code="nazev_par_zkr" Text="Dodavatel" Width="130"/></ListView><Button Code="Button_1" Enabled="0" Visible="0" Text="Nový doklad"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- ResultSet[1] (27 rows): doklad, spz, stav, prij_datum_od, prij_datum_do, doklad_push, nazev_par_zkr
--   10AP2600000013 / TA_AVIZO_3671573LHUO | 5I5 1209 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000013 | TA_PAR_96620547395sv
--   10AP2600000014 / TA_AVIZO_6754716QZYJ | 9G5 5648 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000014 | TA_PAR_96620547395sv
--   10AP2600000015 / TA_AVIZO_9498089WMDO | 7B0 8497 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000015 | TA_PAR_96620547395sv
--   10AP2600000016 / TA_AVIZO_1242533JWPG | 1Q5 2197 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000016 | TA_PAR_96620547395sv
--   10AP2600000017 / TA_AVIZO_2758404UJTP | 4S9 8452 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000017 | TA_PAR_96620547395sv
--   10AP2600000018 / TA_AVIZO_5877048KWZO |  | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000018 | TA_PAR_96620547395sv
--   10AP2600000038 / TA_AVIZO_8964999UHSC | 5Q0 4596 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000038 | TA_PAR_14156986071SL
--   10AP2600000039 / TA_AVIZO_9494839KJUU | 2Q3 6167 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000039 | TA_PAR_14156986071SL
--   10AP2600000040 / TA_AVIZO_4349394DQMS | 1N0 7963 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000040 | TA_PAR_14156986071SL
--   10AP2600000041 / TA_AVIZO_4495026LFNP | 1L8 6235 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000041 | TA_PAR_14156986071SL
--   ... (17 more rows)

-- [2026-04-14 10:53:46] step 2
EXEC dbo.ZB6_PR_VYKL_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 30,
    @text = N'10AP2600000073',
    @menuCode = N'OK',
    @button = N''
GO

-- ResultSet[0] (1 rows): 
--   10,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_SPZ" ScreenType = "10" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Zadej reg. značku vozidla&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Reg. značka vozidla" TextAlign="TopCenter"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" Text="4X3 4502" ConfirmEAN="1"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:53:46] step 3
EXEC dbo.ZB6_PR_VYKL_SPZ
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'4X3 4502',
    @menuCode = N'OK',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   30,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_DOPRAVCE_SEZN" ScreenType = "30" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font15 vmch3&quot; style=&quot;font-size:15pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Vyber dopravce&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="dopravce_value" AllowSendNotPresentValues="1"><Column Code="dopravce" Text="Dopravce" Width="130"/></ListView></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- ResultSet[1] (8 rows): dopravce, dopravce_value, serad
--   Geis | 0 | 0
--   DPD | 30 | 0
--   Česká pošta | 50 | 0
--   PPL | 60 | 0
--   Osobní odběr | 170 | 0
--   Interní | 190 | 0
--   Zásilkovna | 210 | 0
--   WEDO | 230 | 0

-- [2026-04-14 10:53:46] step 4
EXEC dbo.ZB6_PR_VYKL_DOPRAVCE_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 30,
    @text = N'0',
    @menuCode = N'OK'
GO

-- ResultSet[0] (1 rows): 
--   21,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_INT_STITEK" ScreenType = "21" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Zadej množství nákladových kusů a načti transportní obal&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;10AP2600000073&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad (ext.):&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;TA_AVIZO_2529287FXAR&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Reg. značka vozidla:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;4X3 4502&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Množství nákladových kusů"/><Label Code="Text_2" Enabled="1" Visible="1" Text="Kód transportního obalu"/><Label Code="Text_3" Enabled="0" Visible="0" Text="Text_3"/><Label Code="Text_4" Enabled="0" Visible="0" Text="Text 4"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" Focus="1"/><TextBox Code="Edit_text_2" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit vykládku"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Přerušit vykládku"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:53:46] step 5
EXEC dbo.ZB6_PR_VYKL_TO_INT_STITEK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'1',
    @text2 = N'TO11128',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   30,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_TYP" ScreenType = "30" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font15 vmch3&quot; style=&quot;font-size:15pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Vyber typ obalu&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="obal_typ_kod" AllowSendNotPresentValues="1"><Column Code="obal_typ_kod" Text="Kód typu obalu" Width="130"/><Column Code="nazev" Text="Název" Width="130"/></ListView></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Nevratný"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- ResultSet[1] (1 rows): obal_typ_kod, nazev
--   EURO_DMG             | Europaleta - poškozeno

-- [2026-04-14 10:53:47] step 6
EXEC dbo.ZB6_PR_VYKL_TO_TYP
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 30,
    @text = N'EURO_DMG',
    @menuCode = N'OK'
GO

-- ResultSet[0] (1 rows): 
--   10,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_UM" ScreenType = "10" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti cílové umístění transportního obalu&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Kód T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;TO11128&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Množství nákladových kusů:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;1&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód umístění" TextAlign="TopCenter"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:47] step 7
EXEC dbo.ZB6_PR_VYKL_TO_UM
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'PP.01',
    @menuCode = N'OK',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   21,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_INT_STITEK" ScreenType = "21" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Zadej množství nákladových kusů a načti transportní obal&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;10AP2600000073&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad (ext.):&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;TA_AVIZO_2529287FXAR&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Reg. značka vozidla:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;4X3 4502&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Množství nákladových kusů"/><Label Code="Text_2" Enabled="1" Visible="1" Text="Kód transportního obalu"/><Label Code="Text_3" Enabled="0" Visible="0" Text="Text_3"/><Label Code="Text_4" Enabled="0" Visible="0" Text="Text 4"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" Focus="1"/><TextBox Code="Edit_text_2" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit vykládku"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Přerušit vykládku"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:53:47] step 8
EXEC dbo.ZB6_PR_VYKL_TO_INT_STITEK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'',
    @button = N'BUTTON_1',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   80,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_KONEC_INFO" ScreenType = "80" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načetl jsi všechny transportní obaly z vykládky?&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;10AP2600000073&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad (ext.):&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;TA_AVIZO_2529287FXAR&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Reg. značka vozidla:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;4X3 4502&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;1&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Celkový počet N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;1&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><TextBox Code="Edit_text_1" Enabled="0" Visible="0" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Tisk seznamu T.O."/><Button Code="Button_2" Enabled="0" Visible="0" Text="Button_2"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="Ano"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Ne"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:53:47] step 9
EXEC dbo.ZB6_PR_VYKL_TO_KONEC_INFO
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 50,
    @text = N'',
    @menuCode = N'',
    @button = N'BUTTON_1',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   20,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.YXM_TISK_LIB_ETIKETY_FORMAT" ScreenType = "20" ScreenBackColor = "" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;22&quot; color=&quot;black&quot; class=&quot;font22&quot;&gt;Vyber typ tisku&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Definice tisku"/><Label Code="Text_2" Enabled="0" Visible="0" Text="Jazyk"/><Label Code="Text_3" Enabled="1" Visible="1" Text="Množství"/><Label Code="Text_4" Enabled="0" Visible="0" Text="Text_4 EAN"/><ComboBox Code="combo_1" Enabled="1" Visible="1"/><ComboBox Code="combo_2" Enabled="0" Visible="0"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="1" Focus="1"/><TextBox Code="Edit_text_3" Enabled="1" Visible="1" Text="1" Mask="Error=Lze zadat pouze čísla;Regex=^(\d{0,6})$" ConfirmEAN="1" SelectTextOnFocus="1"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="1"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="0" Checked="0" Text="Netisknout"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text="Netisknout vše" DisplayOrder="10"/></Menu></UIDefinition>

-- ResultSet[1] (1 rows): , Text, Value
--   combo_1 | Seznam transportních obalů | 49709895_11_14185_1

-- [2026-04-14 10:53:47] step 10
EXEC dbo.YXM_TISK_LIB_ETIKETY_FORMAT
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 20,
    @text1 = N'49709895_11_14185_1',
    @text2 = N'',
    @text3 = N'1',
    @text4 = N'',
    @menuCode = N'OK',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   30,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.YXM_TISK_LIB_TISK_SEZN" ScreenType = "30" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font15 vmch3&quot; style=&quot;font-size:15pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Vyber tiskárnu pro tisk Papír A4&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;span class=&quot;font13 vmch4&quot; style=&quot;font-size:13pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="computer_mask" AllowSendNotPresentValues="1"><Column Code="visual_printer_name" Text="Název" Width="150"/><Column Code="computer_mask" Text="Zařízení" Width="90"/><Column Code="priorita" Text="Priorita" Width="90"/></ListView></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="0" Checked="0" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- ResultSet[1] (28 rows): printer_name, computer_mask, visual_printer_name, priorita
--   BBK1_EC_10.2.3.32 | BBK.P01 | BBK.P01 A4 | 0
--   BBK2_EC_10.2.3.36 | BBK.P02 | BBK.P02 A4 | 0
--   BBK3_EC_10.2.3.37 | BBK.P03 | BBK.P03 A4 | 0
--   BBK4_EC_10.2.3.40 | BBK.P04 | BBK.P04 A4 | 0
--   BBK5_EC_10.2.3.204 | BBK.P05 | BBK.P05 A4 | 0
--   BBK6_EC_10.2.3.203 | BBK.P06 | BBK.P06 A4 | 0
--   BBO2_EC_10.2.3.12 | BBO.P02 | BBO.P02 A4 | 0
--   BBO3_EC_10.2.3.14 | BBO.P03 | BBO.P03 A4 | 0
--   BBO5_EC_10.2.3.22 | BBO.P05 | BBO.P05 A4 | 0
--   BBO6_EC_10.2.3.24 | BBO.P06 | BBO.P06 A4 | 0
--   ... (18 more rows)

-- [2026-04-14 10:53:47] step 11
EXEC dbo.YXM_TISK_LIB_TISK_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 30,
    @text = N'SMB.P09',
    @menuCode = N'OK'
GO

-- ResultSet[0] (1 rows): 
--   80,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_KONEC_INFO" ScreenType = "80" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načetl jsi všechny transportní obaly z vykládky?&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;10AP2600000073&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad (ext.):&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;TA_AVIZO_2529287FXAR&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Reg. značka vozidla:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;4X3 4502&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;1&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Celkový počet N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;1&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><TextBox Code="Edit_text_1" Enabled="0" Visible="0" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Tisk seznamu T.O."/><Button Code="Button_2" Enabled="0" Visible="0" Text="Button_2"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="Ano"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Ne"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:53:47] step 12
EXEC dbo.ZB6_PR_VYKL_TO_KONEC_INFO
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 50,
    @text = N'',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   100,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_SEZN" ScreenType = "100" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font15 vmch3&quot; style=&quot;font-size:15pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Vyber doklad&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="doklad_push" AllowSendNotPresentValues="1"><Column Code="doklad" Text="Doklad" Width="500"/><Column Code="spz" Text="Reg. značka vozidla" Width="90"/><Column Code="stav" Text="Stav" Width="90"/><Column Code="prij_datum_od" Text="Vykládka od" Width="300"/><Column Code="prij_datum_do" Text="Vykládka do" Width="300"/><Column Code="nazev_par_zkr" Text="Dodavatel" Width="130"/></ListView><Button Code="Button_1" Enabled="0" Visible="0" Text="Nový doklad"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- ResultSet[1] (26 rows): doklad, spz, stav, prij_datum_od, prij_datum_do, doklad_push, nazev_par_zkr
--   10AP2600000013 / TA_AVIZO_3671573LHUO | 5I5 1209 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000013 | TA_PAR_96620547395sv
--   10AP2600000014 / TA_AVIZO_6754716QZYJ | 9G5 5648 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000014 | TA_PAR_96620547395sv
--   10AP2600000015 / TA_AVIZO_9498089WMDO | 7B0 8497 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000015 | TA_PAR_96620547395sv
--   10AP2600000016 / TA_AVIZO_1242533JWPG | 1Q5 2197 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000016 | TA_PAR_96620547395sv
--   10AP2600000017 / TA_AVIZO_2758404UJTP | 4S9 8452 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000017 | TA_PAR_96620547395sv
--   10AP2600000018 / TA_AVIZO_5877048KWZO |  | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000018 | TA_PAR_96620547395sv
--   10AP2600000038 / TA_AVIZO_8964999UHSC | 5Q0 4596 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000038 | TA_PAR_14156986071SL
--   10AP2600000039 / TA_AVIZO_9494839KJUU | 2Q3 6167 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000039 | TA_PAR_14156986071SL
--   10AP2600000040 / TA_AVIZO_4349394DQMS | 1N0 7963 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000040 | TA_PAR_14156986071SL
--   10AP2600000041 / TA_AVIZO_4495026LFNP | 1L8 6235 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000041 | TA_PAR_14156986071SL
--   ... (16 more rows)

-- [2026-04-14 10:53:47] step 13
EXEC dbo.ZB6_PR_VYKL_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 30,
    @text = N'',
    @menuCode = N'ESC',
    @button = N''
GO

-- ResultSet[0] (1 rows): 
--   60,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.YAT_MENU_SELECTED" ScreenType = "60" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" ForeColor="0,0,0" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;white&quot; class=&quot;font08&quot;&gt;Vyber činnost ze seznamu&lt;/font&gt;&lt;/p&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ViewType="LargeIcon" ImageColumnName="picture" ReturnValueColumnName="code"><Column Code="Label" Text="Název" Width="100" ConfirmEAN="0"/></ListView></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Odhlášení"/><MenuItem Code="Button_Ok" Enabled="0" Text="OK"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text="Párování mobilní tiskárny"/><MenuItem Code="Button_Cust_2" Enabled="0" Checked="0" Text="Moje výkony"/></Menu></UIDefinition>

-- ResultSet[1] (30 rows): Label, Code, picture
--   Kontrola nosičů na umístění | ZHD_OBAL_KONT | 
--   Vykládka na příjmu | ZB6_PR_VYKL | vykladka_na_prijmu
--   Předpříjem 2 | ZCD_PREDPRIJEM | predprijem
--   Příjem 10 | ZD2_PRIJEM | prijem
--   AutoStore | ZCB_AS_PORT | vychystavani_z_autostore
--   Kardex | ZBG_ZAKLADACE | univerzalni
--   Naskl./Preskl. - BS,NR | ZAI_PRESKL | zaskladneni_z_prijmu
--   Přeskladnění do RP | ZEM_PRESKL | univerzalni
--   Přeskladnění bez úkolu | YVC_PRESKL_BEZ_UK | preskladneni_volne
--   Přesun nosičů | ZB4_NOSIC_PRESUN | univerzalni
--   ... (20 more rows)

-- [2026-04-14 10:53:47] step 14
EXEC dbo.YAT_MENU_SELECTED
    @okno_typ = 100,
    @deviceID = N'100',
    @actionCode = N'ZB6_PR_VYKL',
    @menuCode = N'OK',
    @trace = 0
GO

-- ResultSet[0] (1 rows): 
--   100,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_SEZN" ScreenType = "100" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font15 vmch3&quot; style=&quot;font-size:15pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Vyber doklad&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="doklad_push" AllowSendNotPresentValues="1"><Column Code="doklad" Text="Doklad" Width="500"/><Column Code="spz" Text="Reg. značka vozidla" Width="90"/><Column Code="stav" Text="Stav" Width="90"/><Column Code="prij_datum_od" Text="Vykládka od" Width="300"/><Column Code="prij_datum_do" Text="Vykládka do" Width="300"/><Column Code="nazev_par_zkr" Text="Dodavatel" Width="130"/></ListView><Button Code="Button_1" Enabled="0" Visible="0" Text="Nový doklad"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- ResultSet[1] (26 rows): doklad, spz, stav, prij_datum_od, prij_datum_do, doklad_push, nazev_par_zkr
--   10AP2600000013 / TA_AVIZO_3671573LHUO | 5I5 1209 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000013 | TA_PAR_96620547395sv
--   10AP2600000014 / TA_AVIZO_6754716QZYJ | 9G5 5648 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000014 | TA_PAR_96620547395sv
--   10AP2600000015 / TA_AVIZO_9498089WMDO | 7B0 8497 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000015 | TA_PAR_96620547395sv
--   10AP2600000016 / TA_AVIZO_1242533JWPG | 1Q5 2197 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000016 | TA_PAR_96620547395sv
--   10AP2600000017 / TA_AVIZO_2758404UJTP | 4S9 8452 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000017 | TA_PAR_96620547395sv
--   10AP2600000018 / TA_AVIZO_5877048KWZO |  | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000018 | TA_PAR_96620547395sv
--   10AP2600000038 / TA_AVIZO_8964999UHSC | 5Q0 4596 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000038 | TA_PAR_14156986071SL
--   10AP2600000039 / TA_AVIZO_9494839KJUU | 2Q3 6167 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000039 | TA_PAR_14156986071SL
--   10AP2600000040 / TA_AVIZO_4349394DQMS | 1N0 7963 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000040 | TA_PAR_14156986071SL
--   10AP2600000041 / TA_AVIZO_4495026LFNP | 1L8 6235 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000041 | TA_PAR_14156986071SL
--   ... (16 more rows)

-- [2026-04-14 10:53:47] step 15
EXEC dbo.ZB6_PR_VYKL_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 30,
    @text = N'10AP2600000074',
    @menuCode = N'OK',
    @button = N''
GO

-- ResultSet[0] (1 rows): 
--   10,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_SPZ" ScreenType = "10" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Zadej reg. značku vozidla&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Reg. značka vozidla" TextAlign="TopCenter"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" Text="5Z1 1001" ConfirmEAN="1"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:53:47] step 16
EXEC dbo.ZB6_PR_VYKL_SPZ
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'5Z1 1001',
    @menuCode = N'OK',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   30,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_DOPRAVCE_SEZN" ScreenType = "30" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font15 vmch3&quot; style=&quot;font-size:15pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Vyber dopravce&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="dopravce_value" AllowSendNotPresentValues="1"><Column Code="dopravce" Text="Dopravce" Width="130"/></ListView></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- ResultSet[1] (8 rows): dopravce, dopravce_value, serad
--   Geis | 0 | 0
--   DPD | 30 | 0
--   Česká pošta | 50 | 0
--   PPL | 60 | 0
--   Osobní odběr | 170 | 0
--   Interní | 190 | 0
--   Zásilkovna | 210 | 0
--   WEDO | 230 | 0

-- [2026-04-14 10:53:47] step 17
EXEC dbo.ZB6_PR_VYKL_DOPRAVCE_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 30,
    @text = N'0',
    @menuCode = N'OK'
GO

-- ResultSet[0] (1 rows): 
--   21,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_INT_STITEK" ScreenType = "21" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Zadej množství nákladových kusů a načti transportní obal&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;10AP2600000074&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad (ext.):&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;TA_AVIZO_9584106CDNX&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Reg. značka vozidla:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;5Z1 1001&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Množství nákladových kusů"/><Label Code="Text_2" Enabled="1" Visible="1" Text="Kód transportního obalu"/><Label Code="Text_3" Enabled="0" Visible="0" Text="Text_3"/><Label Code="Text_4" Enabled="0" Visible="0" Text="Text 4"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" Focus="1"/><TextBox Code="Edit_text_2" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit vykládku"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Přerušit vykládku"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:53:47] step 18
EXEC dbo.ZB6_PR_VYKL_TO_INT_STITEK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'2',
    @text2 = N'TO24367',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   30,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_TYP" ScreenType = "30" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font15 vmch3&quot; style=&quot;font-size:15pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Vyber typ obalu&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="obal_typ_kod" AllowSendNotPresentValues="1"><Column Code="obal_typ_kod" Text="Kód typu obalu" Width="130"/><Column Code="nazev" Text="Název" Width="130"/></ListView></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Nevratný"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- ResultSet[1] (1 rows): obal_typ_kod, nazev
--   EURO_DMG             | Europaleta - poškozeno

-- [2026-04-14 10:53:47] step 19
EXEC dbo.ZB6_PR_VYKL_TO_TYP
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 30,
    @text = N'EURO_DMG',
    @menuCode = N'OK'
GO

-- ResultSet[0] (1 rows): 
--   10,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_UM" ScreenType = "10" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti cílové umístění transportního obalu&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Kód T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;TO24367&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Množství nákladových kusů:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;2&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód umístění" TextAlign="TopCenter"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:47] step 20
EXEC dbo.ZB6_PR_VYKL_TO_UM
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'PP.02',
    @menuCode = N'OK',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   21,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_INT_STITEK" ScreenType = "21" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Zadej množství nákladových kusů a načti transportní obal&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;10AP2600000074&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad (ext.):&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;TA_AVIZO_9584106CDNX&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Reg. značka vozidla:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;5Z1 1001&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Množství nákladových kusů"/><Label Code="Text_2" Enabled="1" Visible="1" Text="Kód transportního obalu"/><Label Code="Text_3" Enabled="0" Visible="0" Text="Text_3"/><Label Code="Text_4" Enabled="0" Visible="0" Text="Text 4"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" Focus="1"/><TextBox Code="Edit_text_2" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit vykládku"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Přerušit vykládku"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:53:47] step 21
EXEC dbo.ZB6_PR_VYKL_TO_INT_STITEK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'',
    @button = N'BUTTON_1',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   80,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_KONEC_INFO" ScreenType = "80" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načetl jsi všechny transportní obaly z vykládky?&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;10AP2600000074&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad (ext.):&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;TA_AVIZO_9584106CDNX&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Reg. značka vozidla:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;5Z1 1001&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;1&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Celkový počet N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;2&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><TextBox Code="Edit_text_1" Enabled="0" Visible="0" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Tisk seznamu T.O."/><Button Code="Button_2" Enabled="0" Visible="0" Text="Button_2"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="Ano"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Ne"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:53:48] step 22
EXEC dbo.ZB6_PR_VYKL_TO_KONEC_INFO
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 50,
    @text = N'',
    @menuCode = N'',
    @button = N'BUTTON_1',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   20,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.YXM_TISK_LIB_ETIKETY_FORMAT" ScreenType = "20" ScreenBackColor = "" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;22&quot; color=&quot;black&quot; class=&quot;font22&quot;&gt;Vyber typ tisku&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Definice tisku"/><Label Code="Text_2" Enabled="0" Visible="0" Text="Jazyk"/><Label Code="Text_3" Enabled="1" Visible="1" Text="Množství"/><Label Code="Text_4" Enabled="0" Visible="0" Text="Text_4 EAN"/><ComboBox Code="combo_1" Enabled="1" Visible="1"/><ComboBox Code="combo_2" Enabled="0" Visible="0"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="1" Focus="1"/><TextBox Code="Edit_text_3" Enabled="1" Visible="1" Text="1" Mask="Error=Lze zadat pouze čísla;Regex=^(\d{0,6})$" ConfirmEAN="1" SelectTextOnFocus="1"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="1"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="0" Checked="0" Text="Netisknout"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text="Netisknout vše" DisplayOrder="10"/></Menu></UIDefinition>

-- ResultSet[1] (1 rows): , Text, Value
--   combo_1 | Seznam transportních obalů | 49709895_11_14185_1

-- [2026-04-14 10:53:48] step 23
EXEC dbo.YXM_TISK_LIB_ETIKETY_FORMAT
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 20,
    @text1 = N'49709895_11_14185_1',
    @text2 = N'',
    @text3 = N'1',
    @text4 = N'',
    @menuCode = N'OK',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   30,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.YXM_TISK_LIB_TISK_SEZN" ScreenType = "30" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font15 vmch3&quot; style=&quot;font-size:15pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Vyber tiskárnu pro tisk Papír A4&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;span class=&quot;font13 vmch4&quot; style=&quot;font-size:13pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="computer_mask" AllowSendNotPresentValues="1"><Column Code="visual_printer_name" Text="Název" Width="150"/><Column Code="computer_mask" Text="Zařízení" Width="90"/><Column Code="priorita" Text="Priorita" Width="90"/></ListView></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="0" Checked="0" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- ResultSet[1] (28 rows): printer_name, computer_mask, visual_printer_name, priorita
--   BBK1_EC_10.2.3.32 | BBK.P01 | BBK.P01 A4 | 0
--   BBK2_EC_10.2.3.36 | BBK.P02 | BBK.P02 A4 | 0
--   BBK3_EC_10.2.3.37 | BBK.P03 | BBK.P03 A4 | 0
--   BBK4_EC_10.2.3.40 | BBK.P04 | BBK.P04 A4 | 0
--   BBK5_EC_10.2.3.204 | BBK.P05 | BBK.P05 A4 | 0
--   BBK6_EC_10.2.3.203 | BBK.P06 | BBK.P06 A4 | 0
--   BBO2_EC_10.2.3.12 | BBO.P02 | BBO.P02 A4 | 0
--   BBO3_EC_10.2.3.14 | BBO.P03 | BBO.P03 A4 | 0
--   BBO5_EC_10.2.3.22 | BBO.P05 | BBO.P05 A4 | 0
--   BBO6_EC_10.2.3.24 | BBO.P06 | BBO.P06 A4 | 0
--   ... (18 more rows)

-- [2026-04-14 10:53:48] step 24
EXEC dbo.YXM_TISK_LIB_TISK_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 30,
    @text = N'SMB.P09',
    @menuCode = N'OK'
GO

-- ResultSet[0] (1 rows): 
--   80,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_KONEC_INFO" ScreenType = "80" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načetl jsi všechny transportní obaly z vykládky?&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;10AP2600000074&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad (ext.):&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;TA_AVIZO_9584106CDNX&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Reg. značka vozidla:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;5Z1 1001&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;1&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Celkový počet N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;2&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><TextBox Code="Edit_text_1" Enabled="0" Visible="0" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Tisk seznamu T.O."/><Button Code="Button_2" Enabled="0" Visible="0" Text="Button_2"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="Ano"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Ne"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:53:48] step 25
EXEC dbo.ZB6_PR_VYKL_TO_KONEC_INFO
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 50,
    @text = N'',
    @menuCode = N'ESC',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   21,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_INT_STITEK" ScreenType = "21" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Zadej množství nákladových kusů a načti transportní obal&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;10AP2600000074&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad (ext.):&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;TA_AVIZO_9584106CDNX&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Reg. značka vozidla:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;5Z1 1001&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Množství nákladových kusů"/><Label Code="Text_2" Enabled="1" Visible="1" Text="Kód transportního obalu"/><Label Code="Text_3" Enabled="0" Visible="0" Text="Text_3"/><Label Code="Text_4" Enabled="0" Visible="0" Text="Text 4"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" Focus="1"/><TextBox Code="Edit_text_2" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit vykládku"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Přerušit vykládku"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:53:48] step 26
EXEC dbo.ZB6_PR_VYKL_TO_INT_STITEK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'',
    @button = N'BUTTON_1',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   80,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_KONEC_INFO" ScreenType = "80" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načetl jsi všechny transportní obaly z vykládky?&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;10AP2600000074&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad (ext.):&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;TA_AVIZO_9584106CDNX&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Reg. značka vozidla:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;5Z1 1001&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;1&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Celkový počet N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;2&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><TextBox Code="Edit_text_1" Enabled="0" Visible="0" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Tisk seznamu T.O."/><Button Code="Button_2" Enabled="0" Visible="0" Text="Button_2"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="Ano"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Ne"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:53:48] step 27
EXEC dbo.ZB6_PR_VYKL_TO_KONEC_INFO
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 50,
    @text = N'',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   100,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_SEZN" ScreenType = "100" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font15 vmch3&quot; style=&quot;font-size:15pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Vyber doklad&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="doklad_push" AllowSendNotPresentValues="1"><Column Code="doklad" Text="Doklad" Width="500"/><Column Code="spz" Text="Reg. značka vozidla" Width="90"/><Column Code="stav" Text="Stav" Width="90"/><Column Code="prij_datum_od" Text="Vykládka od" Width="300"/><Column Code="prij_datum_do" Text="Vykládka do" Width="300"/><Column Code="nazev_par_zkr" Text="Dodavatel" Width="130"/></ListView><Button Code="Button_1" Enabled="0" Visible="0" Text="Nový doklad"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- ResultSet[1] (25 rows): doklad, spz, stav, prij_datum_od, prij_datum_do, doklad_push, nazev_par_zkr
--   10AP2600000013 / TA_AVIZO_3671573LHUO | 5I5 1209 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000013 | TA_PAR_96620547395sv
--   10AP2600000014 / TA_AVIZO_6754716QZYJ | 9G5 5648 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000014 | TA_PAR_96620547395sv
--   10AP2600000015 / TA_AVIZO_9498089WMDO | 7B0 8497 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000015 | TA_PAR_96620547395sv
--   10AP2600000016 / TA_AVIZO_1242533JWPG | 1Q5 2197 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000016 | TA_PAR_96620547395sv
--   10AP2600000017 / TA_AVIZO_2758404UJTP | 4S9 8452 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000017 | TA_PAR_96620547395sv
--   10AP2600000018 / TA_AVIZO_5877048KWZO |  | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000018 | TA_PAR_96620547395sv
--   10AP2600000038 / TA_AVIZO_8964999UHSC | 5Q0 4596 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000038 | TA_PAR_14156986071SL
--   10AP2600000039 / TA_AVIZO_9494839KJUU | 2Q3 6167 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000039 | TA_PAR_14156986071SL
--   10AP2600000040 / TA_AVIZO_4349394DQMS | 1N0 7963 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000040 | TA_PAR_14156986071SL
--   10AP2600000041 / TA_AVIZO_4495026LFNP | 1L8 6235 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000041 | TA_PAR_14156986071SL
--   ... (15 more rows)

-- [2026-04-14 10:53:48] step 28
EXEC dbo.ZB6_PR_VYKL_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 30,
    @text = N'',
    @menuCode = N'ESC',
    @button = N''
GO

-- ResultSet[0] (1 rows): 
--   60,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.YAT_MENU_SELECTED" ScreenType = "60" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" ForeColor="0,0,0" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;white&quot; class=&quot;font08&quot;&gt;Vyber činnost ze seznamu&lt;/font&gt;&lt;/p&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ViewType="LargeIcon" ImageColumnName="picture" ReturnValueColumnName="code"><Column Code="Label" Text="Název" Width="100" ConfirmEAN="0"/></ListView></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Odhlášení"/><MenuItem Code="Button_Ok" Enabled="0" Text="OK"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text="Párování mobilní tiskárny"/><MenuItem Code="Button_Cust_2" Enabled="0" Checked="0" Text="Moje výkony"/></Menu></UIDefinition>

-- ResultSet[1] (30 rows): Label, Code, picture
--   Kontrola nosičů na umístění | ZHD_OBAL_KONT | 
--   Vykládka na příjmu | ZB6_PR_VYKL | vykladka_na_prijmu
--   Předpříjem 2 | ZCD_PREDPRIJEM | predprijem
--   Příjem 10 | ZD2_PRIJEM | prijem
--   AutoStore | ZCB_AS_PORT | vychystavani_z_autostore
--   Kardex | ZBG_ZAKLADACE | univerzalni
--   Naskl./Preskl. - BS,NR | ZAI_PRESKL | zaskladneni_z_prijmu
--   Přeskladnění do RP | ZEM_PRESKL | univerzalni
--   Přeskladnění bez úkolu | YVC_PRESKL_BEZ_UK | preskladneni_volne
--   Přesun nosičů | ZB4_NOSIC_PRESUN | univerzalni
--   ... (20 more rows)

-- [2026-04-14 10:53:48] step 29
EXEC dbo.YAT_MENU_SELECTED
    @okno_typ = 100,
    @deviceID = N'100',
    @actionCode = N'ZB6_PR_VYKL',
    @menuCode = N'OK',
    @trace = 0
GO

-- ResultSet[0] (1 rows): 
--   100,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_SEZN" ScreenType = "100" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font15 vmch3&quot; style=&quot;font-size:15pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Vyber doklad&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="doklad_push" AllowSendNotPresentValues="1"><Column Code="doklad" Text="Doklad" Width="500"/><Column Code="spz" Text="Reg. značka vozidla" Width="90"/><Column Code="stav" Text="Stav" Width="90"/><Column Code="prij_datum_od" Text="Vykládka od" Width="300"/><Column Code="prij_datum_do" Text="Vykládka do" Width="300"/><Column Code="nazev_par_zkr" Text="Dodavatel" Width="130"/></ListView><Button Code="Button_1" Enabled="0" Visible="0" Text="Nový doklad"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- ResultSet[1] (25 rows): doklad, spz, stav, prij_datum_od, prij_datum_do, doklad_push, nazev_par_zkr
--   10AP2600000013 / TA_AVIZO_3671573LHUO | 5I5 1209 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000013 | TA_PAR_96620547395sv
--   10AP2600000014 / TA_AVIZO_6754716QZYJ | 9G5 5648 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000014 | TA_PAR_96620547395sv
--   10AP2600000015 / TA_AVIZO_9498089WMDO | 7B0 8497 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000015 | TA_PAR_96620547395sv
--   10AP2600000016 / TA_AVIZO_1242533JWPG | 1Q5 2197 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000016 | TA_PAR_96620547395sv
--   10AP2600000017 / TA_AVIZO_2758404UJTP | 4S9 8452 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000017 | TA_PAR_96620547395sv
--   10AP2600000018 / TA_AVIZO_5877048KWZO |  | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000018 | TA_PAR_96620547395sv
--   10AP2600000038 / TA_AVIZO_8964999UHSC | 5Q0 4596 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000038 | TA_PAR_14156986071SL
--   10AP2600000039 / TA_AVIZO_9494839KJUU | 2Q3 6167 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000039 | TA_PAR_14156986071SL
--   10AP2600000040 / TA_AVIZO_4349394DQMS | 1N0 7963 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000040 | TA_PAR_14156986071SL
--   10AP2600000041 / TA_AVIZO_4495026LFNP | 1L8 6235 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000041 | TA_PAR_14156986071SL
--   ... (15 more rows)

-- [2026-04-14 10:53:48] step 30
EXEC dbo.ZB6_PR_VYKL_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 30,
    @text = N'10AP2600000075',
    @menuCode = N'OK',
    @button = N''
GO

-- ResultSet[0] (1 rows): 
--   10,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_SPZ" ScreenType = "10" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Zadej reg. značku vozidla&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Reg. značka vozidla" TextAlign="TopCenter"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" Text="0T7 8215" ConfirmEAN="1"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:53:48] step 31
EXEC dbo.ZB6_PR_VYKL_SPZ
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'0T7 8215',
    @menuCode = N'OK',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   30,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_DOPRAVCE_SEZN" ScreenType = "30" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font15 vmch3&quot; style=&quot;font-size:15pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Vyber dopravce&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="dopravce_value" AllowSendNotPresentValues="1"><Column Code="dopravce" Text="Dopravce" Width="130"/></ListView></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- ResultSet[1] (8 rows): dopravce, dopravce_value, serad
--   Geis | 0 | 0
--   DPD | 30 | 0
--   Česká pošta | 50 | 0
--   PPL | 60 | 0
--   Osobní odběr | 170 | 0
--   Interní | 190 | 0
--   Zásilkovna | 210 | 0
--   WEDO | 230 | 0

-- [2026-04-14 10:53:48] step 32
EXEC dbo.ZB6_PR_VYKL_DOPRAVCE_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 30,
    @text = N'0',
    @menuCode = N'OK'
GO

-- ResultSet[0] (1 rows): 
--   21,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_INT_STITEK" ScreenType = "21" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Zadej množství nákladových kusů a načti transportní obal&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;10AP2600000075&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad (ext.):&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;TA_AVIZO_9201705NRKU&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Reg. značka vozidla:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;0T7 8215&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Množství nákladových kusů"/><Label Code="Text_2" Enabled="1" Visible="1" Text="Kód transportního obalu"/><Label Code="Text_3" Enabled="0" Visible="0" Text="Text_3"/><Label Code="Text_4" Enabled="0" Visible="0" Text="Text 4"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" Focus="1"/><TextBox Code="Edit_text_2" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit vykládku"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Přerušit vykládku"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:53:48] step 33
EXEC dbo.ZB6_PR_VYKL_TO_INT_STITEK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'2',
    @text2 = N'TO66644',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   30,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_TYP" ScreenType = "30" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font15 vmch3&quot; style=&quot;font-size:15pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Vyber typ obalu&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="obal_typ_kod" AllowSendNotPresentValues="1"><Column Code="obal_typ_kod" Text="Kód typu obalu" Width="130"/><Column Code="nazev" Text="Název" Width="130"/></ListView></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Nevratný"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- ResultSet[1] (1 rows): obal_typ_kod, nazev
--   EURO_DMG             | Europaleta - poškozeno

-- [2026-04-14 10:53:48] step 34
EXEC dbo.ZB6_PR_VYKL_TO_TYP
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 30,
    @text = N'EURO_DMG',
    @menuCode = N'OK'
GO

-- ResultSet[0] (1 rows): 
--   10,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_UM" ScreenType = "10" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti cílové umístění transportního obalu&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Kód T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;TO66644&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Množství nákladových kusů:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;2&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód umístění" TextAlign="TopCenter"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:48] step 35
EXEC dbo.ZB6_PR_VYKL_TO_UM
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'PP.03',
    @menuCode = N'OK',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   21,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_INT_STITEK" ScreenType = "21" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Zadej množství nákladových kusů a načti transportní obal&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;10AP2600000075&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad (ext.):&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;TA_AVIZO_9201705NRKU&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Reg. značka vozidla:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;0T7 8215&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Množství nákladových kusů"/><Label Code="Text_2" Enabled="1" Visible="1" Text="Kód transportního obalu"/><Label Code="Text_3" Enabled="0" Visible="0" Text="Text_3"/><Label Code="Text_4" Enabled="0" Visible="0" Text="Text 4"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" Focus="1"/><TextBox Code="Edit_text_2" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit vykládku"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Přerušit vykládku"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:53:48] step 36
EXEC dbo.ZB6_PR_VYKL_TO_INT_STITEK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'2',
    @text2 = N'TO47909',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   30,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_TYP" ScreenType = "30" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font15 vmch3&quot; style=&quot;font-size:15pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Vyber typ obalu&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="obal_typ_kod" AllowSendNotPresentValues="1"><Column Code="obal_typ_kod" Text="Kód typu obalu" Width="130"/><Column Code="nazev" Text="Název" Width="130"/></ListView></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Nevratný"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- ResultSet[1] (1 rows): obal_typ_kod, nazev
--   EURO_DMG             | Europaleta - poškozeno

-- [2026-04-14 10:53:48] step 37
EXEC dbo.ZB6_PR_VYKL_TO_TYP
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 30,
    @text = N'EURO_DMG',
    @menuCode = N'OK'
GO

-- ResultSet[0] (1 rows): 
--   10,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_UM" ScreenType = "10" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti cílové umístění transportního obalu&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Kód T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;TO47909&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Množství nákladových kusů:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;2&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód umístění" TextAlign="TopCenter"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:48] step 38
EXEC dbo.ZB6_PR_VYKL_TO_UM
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'PP.03',
    @menuCode = N'OK',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   21,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_INT_STITEK" ScreenType = "21" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Zadej množství nákladových kusů a načti transportní obal&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;10AP2600000075&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad (ext.):&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;TA_AVIZO_9201705NRKU&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Reg. značka vozidla:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;0T7 8215&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Množství nákladových kusů"/><Label Code="Text_2" Enabled="1" Visible="1" Text="Kód transportního obalu"/><Label Code="Text_3" Enabled="0" Visible="0" Text="Text_3"/><Label Code="Text_4" Enabled="0" Visible="0" Text="Text 4"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" Focus="1"/><TextBox Code="Edit_text_2" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit vykládku"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Přerušit vykládku"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:53:48] step 39
EXEC dbo.ZB6_PR_VYKL_TO_INT_STITEK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'',
    @button = N'BUTTON_1',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   80,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_KONEC_INFO" ScreenType = "80" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načetl jsi všechny transportní obaly z vykládky?&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;10AP2600000075&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad (ext.):&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;TA_AVIZO_9201705NRKU&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Reg. značka vozidla:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;0T7 8215&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;2&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Celkový počet N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;4&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><TextBox Code="Edit_text_1" Enabled="0" Visible="0" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Tisk seznamu T.O."/><Button Code="Button_2" Enabled="0" Visible="0" Text="Button_2"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="Ano"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Ne"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:53:48] step 40
EXEC dbo.ZB6_PR_VYKL_TO_KONEC_INFO
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 50,
    @text = N'',
    @menuCode = N'',
    @button = N'BUTTON_1',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   20,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.YXM_TISK_LIB_ETIKETY_FORMAT" ScreenType = "20" ScreenBackColor = "" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;22&quot; color=&quot;black&quot; class=&quot;font22&quot;&gt;Vyber typ tisku&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Definice tisku"/><Label Code="Text_2" Enabled="0" Visible="0" Text="Jazyk"/><Label Code="Text_3" Enabled="1" Visible="1" Text="Množství"/><Label Code="Text_4" Enabled="0" Visible="0" Text="Text_4 EAN"/><ComboBox Code="combo_1" Enabled="1" Visible="1"/><ComboBox Code="combo_2" Enabled="0" Visible="0"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="1" Focus="1"/><TextBox Code="Edit_text_3" Enabled="1" Visible="1" Text="1" Mask="Error=Lze zadat pouze čísla;Regex=^(\d{0,6})$" ConfirmEAN="1" SelectTextOnFocus="1"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="1"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="0" Checked="0" Text="Netisknout"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text="Netisknout vše" DisplayOrder="10"/></Menu></UIDefinition>

-- ResultSet[1] (1 rows): , Text, Value
--   combo_1 | Seznam transportních obalů | 49709895_11_14185_1

-- [2026-04-14 10:53:48] step 41
EXEC dbo.YXM_TISK_LIB_ETIKETY_FORMAT
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 20,
    @text1 = N'49709895_11_14185_1',
    @text2 = N'',
    @text3 = N'1',
    @text4 = N'',
    @menuCode = N'OK',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   30,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.YXM_TISK_LIB_TISK_SEZN" ScreenType = "30" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font15 vmch3&quot; style=&quot;font-size:15pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Vyber tiskárnu pro tisk Papír A4&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;span class=&quot;font13 vmch4&quot; style=&quot;font-size:13pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="computer_mask" AllowSendNotPresentValues="1"><Column Code="visual_printer_name" Text="Název" Width="150"/><Column Code="computer_mask" Text="Zařízení" Width="90"/><Column Code="priorita" Text="Priorita" Width="90"/></ListView></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="0" Checked="0" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- ResultSet[1] (28 rows): printer_name, computer_mask, visual_printer_name, priorita
--   BBK1_EC_10.2.3.32 | BBK.P01 | BBK.P01 A4 | 0
--   BBK2_EC_10.2.3.36 | BBK.P02 | BBK.P02 A4 | 0
--   BBK3_EC_10.2.3.37 | BBK.P03 | BBK.P03 A4 | 0
--   BBK4_EC_10.2.3.40 | BBK.P04 | BBK.P04 A4 | 0
--   BBK5_EC_10.2.3.204 | BBK.P05 | BBK.P05 A4 | 0
--   BBK6_EC_10.2.3.203 | BBK.P06 | BBK.P06 A4 | 0
--   BBO2_EC_10.2.3.12 | BBO.P02 | BBO.P02 A4 | 0
--   BBO3_EC_10.2.3.14 | BBO.P03 | BBO.P03 A4 | 0
--   BBO5_EC_10.2.3.22 | BBO.P05 | BBO.P05 A4 | 0
--   BBO6_EC_10.2.3.24 | BBO.P06 | BBO.P06 A4 | 0
--   ... (18 more rows)

-- [2026-04-14 10:53:48] step 42
EXEC dbo.YXM_TISK_LIB_TISK_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 30,
    @text = N'SMB.P09',
    @menuCode = N'OK'
GO

-- ResultSet[0] (1 rows): 
--   80,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_KONEC_INFO" ScreenType = "80" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načetl jsi všechny transportní obaly z vykládky?&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;10AP2600000075&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad (ext.):&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;TA_AVIZO_9201705NRKU&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Reg. značka vozidla:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;0T7 8215&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;2&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Celkový počet N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;4&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><TextBox Code="Edit_text_1" Enabled="0" Visible="0" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Tisk seznamu T.O."/><Button Code="Button_2" Enabled="0" Visible="0" Text="Button_2"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="Ano"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Ne"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:53:48] step 43
EXEC dbo.ZB6_PR_VYKL_TO_KONEC_INFO
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 50,
    @text = N'',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   100,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_SEZN" ScreenType = "100" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font15 vmch3&quot; style=&quot;font-size:15pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Vyber doklad&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="doklad_push" AllowSendNotPresentValues="1"><Column Code="doklad" Text="Doklad" Width="500"/><Column Code="spz" Text="Reg. značka vozidla" Width="90"/><Column Code="stav" Text="Stav" Width="90"/><Column Code="prij_datum_od" Text="Vykládka od" Width="300"/><Column Code="prij_datum_do" Text="Vykládka do" Width="300"/><Column Code="nazev_par_zkr" Text="Dodavatel" Width="130"/></ListView><Button Code="Button_1" Enabled="0" Visible="0" Text="Nový doklad"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- ResultSet[1] (24 rows): doklad, spz, stav, prij_datum_od, prij_datum_do, doklad_push, nazev_par_zkr
--   10AP2600000013 / TA_AVIZO_3671573LHUO | 5I5 1209 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000013 | TA_PAR_96620547395sv
--   10AP2600000014 / TA_AVIZO_6754716QZYJ | 9G5 5648 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000014 | TA_PAR_96620547395sv
--   10AP2600000015 / TA_AVIZO_9498089WMDO | 7B0 8497 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000015 | TA_PAR_96620547395sv
--   10AP2600000016 / TA_AVIZO_1242533JWPG | 1Q5 2197 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000016 | TA_PAR_96620547395sv
--   10AP2600000017 / TA_AVIZO_2758404UJTP | 4S9 8452 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000017 | TA_PAR_96620547395sv
--   10AP2600000018 / TA_AVIZO_5877048KWZO |  | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000018 | TA_PAR_96620547395sv
--   10AP2600000038 / TA_AVIZO_8964999UHSC | 5Q0 4596 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000038 | TA_PAR_14156986071SL
--   10AP2600000039 / TA_AVIZO_9494839KJUU | 2Q3 6167 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000039 | TA_PAR_14156986071SL
--   10AP2600000040 / TA_AVIZO_4349394DQMS | 1N0 7963 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000040 | TA_PAR_14156986071SL
--   10AP2600000041 / TA_AVIZO_4495026LFNP | 1L8 6235 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000041 | TA_PAR_14156986071SL
--   ... (14 more rows)

-- [2026-04-14 10:53:48] step 44
EXEC dbo.ZB6_PR_VYKL_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 30,
    @text = N'',
    @menuCode = N'ESC',
    @button = N''
GO

-- ResultSet[0] (1 rows): 
--   60,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.YAT_MENU_SELECTED" ScreenType = "60" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" ForeColor="0,0,0" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;white&quot; class=&quot;font08&quot;&gt;Vyber činnost ze seznamu&lt;/font&gt;&lt;/p&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ViewType="LargeIcon" ImageColumnName="picture" ReturnValueColumnName="code"><Column Code="Label" Text="Název" Width="100" ConfirmEAN="0"/></ListView></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Odhlášení"/><MenuItem Code="Button_Ok" Enabled="0" Text="OK"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text="Párování mobilní tiskárny"/><MenuItem Code="Button_Cust_2" Enabled="0" Checked="0" Text="Moje výkony"/></Menu></UIDefinition>

-- ResultSet[1] (30 rows): Label, Code, picture
--   Kontrola nosičů na umístění | ZHD_OBAL_KONT | 
--   Vykládka na příjmu | ZB6_PR_VYKL | vykladka_na_prijmu
--   Předpříjem 2 | ZCD_PREDPRIJEM | predprijem
--   Příjem 10 | ZD2_PRIJEM | prijem
--   AutoStore | ZCB_AS_PORT | vychystavani_z_autostore
--   Kardex | ZBG_ZAKLADACE | univerzalni
--   Naskl./Preskl. - BS,NR | ZAI_PRESKL | zaskladneni_z_prijmu
--   Přeskladnění do RP | ZEM_PRESKL | univerzalni
--   Přeskladnění bez úkolu | YVC_PRESKL_BEZ_UK | preskladneni_volne
--   Přesun nosičů | ZB4_NOSIC_PRESUN | univerzalni
--   ... (20 more rows)

-- [2026-04-14 10:53:49] step 45
EXEC dbo.YAT_MENU_SELECTED
    @okno_typ = 100,
    @deviceID = N'100',
    @actionCode = N'ZB6_PR_VYKL',
    @menuCode = N'OK',
    @trace = 0
GO

-- ResultSet[0] (1 rows): 
--   100,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_SEZN" ScreenType = "100" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font15 vmch3&quot; style=&quot;font-size:15pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Vyber doklad&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="doklad_push" AllowSendNotPresentValues="1"><Column Code="doklad" Text="Doklad" Width="500"/><Column Code="spz" Text="Reg. značka vozidla" Width="90"/><Column Code="stav" Text="Stav" Width="90"/><Column Code="prij_datum_od" Text="Vykládka od" Width="300"/><Column Code="prij_datum_do" Text="Vykládka do" Width="300"/><Column Code="nazev_par_zkr" Text="Dodavatel" Width="130"/></ListView><Button Code="Button_1" Enabled="0" Visible="0" Text="Nový doklad"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- ResultSet[1] (24 rows): doklad, spz, stav, prij_datum_od, prij_datum_do, doklad_push, nazev_par_zkr
--   10AP2600000013 / TA_AVIZO_3671573LHUO | 5I5 1209 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000013 | TA_PAR_96620547395sv
--   10AP2600000014 / TA_AVIZO_6754716QZYJ | 9G5 5648 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000014 | TA_PAR_96620547395sv
--   10AP2600000015 / TA_AVIZO_9498089WMDO | 7B0 8497 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000015 | TA_PAR_96620547395sv
--   10AP2600000016 / TA_AVIZO_1242533JWPG | 1Q5 2197 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000016 | TA_PAR_96620547395sv
--   10AP2600000017 / TA_AVIZO_2758404UJTP | 4S9 8452 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000017 | TA_PAR_96620547395sv
--   10AP2600000018 / TA_AVIZO_5877048KWZO |  | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000018 | TA_PAR_96620547395sv
--   10AP2600000038 / TA_AVIZO_8964999UHSC | 5Q0 4596 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000038 | TA_PAR_14156986071SL
--   10AP2600000039 / TA_AVIZO_9494839KJUU | 2Q3 6167 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000039 | TA_PAR_14156986071SL
--   10AP2600000040 / TA_AVIZO_4349394DQMS | 1N0 7963 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000040 | TA_PAR_14156986071SL
--   10AP2600000041 / TA_AVIZO_4495026LFNP | 1L8 6235 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000041 | TA_PAR_14156986071SL
--   ... (14 more rows)

-- [2026-04-14 10:53:49] step 46
EXEC dbo.ZB6_PR_VYKL_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 30,
    @text = N'10AP2600000076',
    @menuCode = N'OK',
    @button = N''
GO

-- ResultSet[0] (1 rows): 
--   10,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_SPZ" ScreenType = "10" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Zadej reg. značku vozidla&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Reg. značka vozidla" TextAlign="TopCenter"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" Text="5Q8 0889" ConfirmEAN="1"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:53:49] step 47
EXEC dbo.ZB6_PR_VYKL_SPZ
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'5Q8 0889',
    @menuCode = N'OK',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   30,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_DOPRAVCE_SEZN" ScreenType = "30" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font15 vmch3&quot; style=&quot;font-size:15pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Vyber dopravce&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="dopravce_value" AllowSendNotPresentValues="1"><Column Code="dopravce" Text="Dopravce" Width="130"/></ListView></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- ResultSet[1] (8 rows): dopravce, dopravce_value, serad
--   Geis | 0 | 0
--   DPD | 30 | 0
--   Česká pošta | 50 | 0
--   PPL | 60 | 0
--   Osobní odběr | 170 | 0
--   Interní | 190 | 0
--   Zásilkovna | 210 | 0
--   WEDO | 230 | 0

-- [2026-04-14 10:53:49] step 48
EXEC dbo.ZB6_PR_VYKL_DOPRAVCE_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 30,
    @text = N'0',
    @menuCode = N'OK'
GO

-- ResultSet[0] (1 rows): 
--   21,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_INT_STITEK" ScreenType = "21" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Zadej množství nákladových kusů a načti transportní obal&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;10AP2600000076&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad (ext.):&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;TA_AVIZO_2448091QYUX&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Reg. značka vozidla:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;5Q8 0889&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Množství nákladových kusů"/><Label Code="Text_2" Enabled="1" Visible="1" Text="Kód transportního obalu"/><Label Code="Text_3" Enabled="0" Visible="0" Text="Text_3"/><Label Code="Text_4" Enabled="0" Visible="0" Text="Text 4"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" Focus="1"/><TextBox Code="Edit_text_2" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit vykládku"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Přerušit vykládku"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:53:49] step 49
EXEC dbo.ZB6_PR_VYKL_TO_INT_STITEK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'1',
    @text2 = N'TO18395',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   30,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_TYP" ScreenType = "30" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font15 vmch3&quot; style=&quot;font-size:15pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Vyber typ obalu&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="obal_typ_kod" AllowSendNotPresentValues="1"><Column Code="obal_typ_kod" Text="Kód typu obalu" Width="130"/><Column Code="nazev" Text="Název" Width="130"/></ListView></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Nevratný"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- ResultSet[1] (1 rows): obal_typ_kod, nazev
--   EURO_DMG             | Europaleta - poškozeno

-- [2026-04-14 10:53:49] step 50
EXEC dbo.ZB6_PR_VYKL_TO_TYP
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 30,
    @text = N'EURO_DMG',
    @menuCode = N'OK'
GO

-- ResultSet[0] (1 rows): 
--   10,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_UM" ScreenType = "10" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti cílové umístění transportního obalu&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Kód T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;TO18395&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Množství nákladových kusů:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;1&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód umístění" TextAlign="TopCenter"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:49] step 51
EXEC dbo.ZB6_PR_VYKL_TO_UM
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'PP.04',
    @menuCode = N'OK',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   21,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_INT_STITEK" ScreenType = "21" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Zadej množství nákladových kusů a načti transportní obal&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;10AP2600000076&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad (ext.):&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;TA_AVIZO_2448091QYUX&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Reg. značka vozidla:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;5Q8 0889&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Množství nákladových kusů"/><Label Code="Text_2" Enabled="1" Visible="1" Text="Kód transportního obalu"/><Label Code="Text_3" Enabled="0" Visible="0" Text="Text_3"/><Label Code="Text_4" Enabled="0" Visible="0" Text="Text 4"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" Focus="1"/><TextBox Code="Edit_text_2" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit vykládku"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Přerušit vykládku"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:53:49] step 52
EXEC dbo.ZB6_PR_VYKL_TO_INT_STITEK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'ESC',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   100,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_SEZN" ScreenType = "100" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font15 vmch3&quot; style=&quot;font-size:15pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Vyber doklad&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="doklad_push" AllowSendNotPresentValues="1"><Column Code="doklad" Text="Doklad" Width="500"/><Column Code="spz" Text="Reg. značka vozidla" Width="90"/><Column Code="stav" Text="Stav" Width="90"/><Column Code="prij_datum_od" Text="Vykládka od" Width="300"/><Column Code="prij_datum_do" Text="Vykládka do" Width="300"/><Column Code="nazev_par_zkr" Text="Dodavatel" Width="130"/></ListView><Button Code="Button_1" Enabled="0" Visible="0" Text="Nový doklad"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- ResultSet[1] (24 rows): doklad, spz, stav, prij_datum_od, prij_datum_do, doklad_push, nazev_par_zkr
--   10AP2600000076 / TA_AVIZO_2448091QYUX | 5Q8 0889 | Zpracovává se | 14.04.2026 00:00:00 | 14.04.2026 00:00:00 | 10AP2600000076 | TA_PAR_60904641261Lk
--   10AP2600000077 / TA_AVIZO_8998816IHRD | 0N8 2350 | Pořízený | 14.04.2026 00:00:00 | 14.04.2026 00:00:00 | 10AP2600000077 | TA_PAR_60904641261Lk
--   10AP2600000078 / TA_AVIZO_4429967WARY |  | Pořízený | 14.04.2026 00:00:00 | 14.04.2026 00:00:00 | 10AP2600000078 | TA_PAR_60904641261Lk
--   10AP2600000013 / TA_AVIZO_3671573LHUO | 5I5 1209 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000013 | TA_PAR_96620547395sv
--   10AP2600000014 / TA_AVIZO_6754716QZYJ | 9G5 5648 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000014 | TA_PAR_96620547395sv
--   10AP2600000015 / TA_AVIZO_9498089WMDO | 7B0 8497 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000015 | TA_PAR_96620547395sv
--   10AP2600000016 / TA_AVIZO_1242533JWPG | 1Q5 2197 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000016 | TA_PAR_96620547395sv
--   10AP2600000017 / TA_AVIZO_2758404UJTP | 4S9 8452 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000017 | TA_PAR_96620547395sv
--   10AP2600000018 / TA_AVIZO_5877048KWZO |  | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000018 | TA_PAR_96620547395sv
--   10AP2600000038 / TA_AVIZO_8964999UHSC | 5Q0 4596 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000038 | TA_PAR_14156986071SL
--   ... (14 more rows)

-- [2026-04-14 10:53:49] step 53
EXEC dbo.ZB6_PR_VYKL_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 30,
    @text = N'10AP2600000076',
    @menuCode = N'OK',
    @button = N''
GO

-- ResultSet[0] (1 rows): 
--   10,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_SPZ" ScreenType = "10" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Zadej reg. značku vozidla&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Reg. značka vozidla" TextAlign="TopCenter"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" Text="5Q8 0889" ConfirmEAN="1"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:53:49] step 54
EXEC dbo.ZB6_PR_VYKL_SPZ
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'5Q8 0889',
    @menuCode = N'OK',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   30,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_DOPRAVCE_SEZN" ScreenType = "30" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font15 vmch3&quot; style=&quot;font-size:15pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Vyber dopravce&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="dopravce_value" AllowSendNotPresentValues="1"><Column Code="dopravce" Text="Dopravce" Width="130"/></ListView></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- ResultSet[1] (8 rows): dopravce, dopravce_value, serad
--   Geis | 0 | 0
--   DPD | 30 | 0
--   Česká pošta | 50 | 0
--   PPL | 60 | 0
--   Osobní odběr | 170 | 0
--   Interní | 190 | 0
--   Zásilkovna | 210 | 0
--   WEDO | 230 | 0

-- [2026-04-14 10:53:49] step 55
EXEC dbo.ZB6_PR_VYKL_DOPRAVCE_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 30,
    @text = N'0',
    @menuCode = N'OK'
GO

-- ResultSet[0] (1 rows): 
--   21,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_INT_STITEK" ScreenType = "21" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Zadej množství nákladových kusů a načti transportní obal&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;10AP2600000076&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad (ext.):&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;TA_AVIZO_2448091QYUX&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Reg. značka vozidla:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;5Q8 0889&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Množství nákladových kusů"/><Label Code="Text_2" Enabled="1" Visible="1" Text="Kód transportního obalu"/><Label Code="Text_3" Enabled="0" Visible="0" Text="Text_3"/><Label Code="Text_4" Enabled="0" Visible="0" Text="Text 4"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" Focus="1"/><TextBox Code="Edit_text_2" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit vykládku"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Přerušit vykládku"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:53:49] step 56
EXEC dbo.ZB6_PR_VYKL_TO_INT_STITEK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'',
    @button = N'BUTTON_1',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   80,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_KONEC_INFO" ScreenType = "80" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načetl jsi všechny transportní obaly z vykládky?&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;10AP2600000076&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad (ext.):&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;TA_AVIZO_2448091QYUX&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Reg. značka vozidla:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;5Q8 0889&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;1&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Celkový počet N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;1&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><TextBox Code="Edit_text_1" Enabled="0" Visible="0" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Tisk seznamu T.O."/><Button Code="Button_2" Enabled="0" Visible="0" Text="Button_2"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="Ano"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Ne"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:53:49] step 57
EXEC dbo.ZB6_PR_VYKL_TO_KONEC_INFO
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 50,
    @text = N'',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   100,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_SEZN" ScreenType = "100" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font15 vmch3&quot; style=&quot;font-size:15pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Vyber doklad&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="doklad_push" AllowSendNotPresentValues="1"><Column Code="doklad" Text="Doklad" Width="500"/><Column Code="spz" Text="Reg. značka vozidla" Width="90"/><Column Code="stav" Text="Stav" Width="90"/><Column Code="prij_datum_od" Text="Vykládka od" Width="300"/><Column Code="prij_datum_do" Text="Vykládka do" Width="300"/><Column Code="nazev_par_zkr" Text="Dodavatel" Width="130"/></ListView><Button Code="Button_1" Enabled="0" Visible="0" Text="Nový doklad"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- ResultSet[1] (23 rows): doklad, spz, stav, prij_datum_od, prij_datum_do, doklad_push, nazev_par_zkr
--   10AP2600000013 / TA_AVIZO_3671573LHUO | 5I5 1209 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000013 | TA_PAR_96620547395sv
--   10AP2600000014 / TA_AVIZO_6754716QZYJ | 9G5 5648 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000014 | TA_PAR_96620547395sv
--   10AP2600000015 / TA_AVIZO_9498089WMDO | 7B0 8497 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000015 | TA_PAR_96620547395sv
--   10AP2600000016 / TA_AVIZO_1242533JWPG | 1Q5 2197 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000016 | TA_PAR_96620547395sv
--   10AP2600000017 / TA_AVIZO_2758404UJTP | 4S9 8452 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000017 | TA_PAR_96620547395sv
--   10AP2600000018 / TA_AVIZO_5877048KWZO |  | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000018 | TA_PAR_96620547395sv
--   10AP2600000038 / TA_AVIZO_8964999UHSC | 5Q0 4596 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000038 | TA_PAR_14156986071SL
--   10AP2600000039 / TA_AVIZO_9494839KJUU | 2Q3 6167 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000039 | TA_PAR_14156986071SL
--   10AP2600000040 / TA_AVIZO_4349394DQMS | 1N0 7963 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000040 | TA_PAR_14156986071SL
--   10AP2600000041 / TA_AVIZO_4495026LFNP | 1L8 6235 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000041 | TA_PAR_14156986071SL
--   ... (13 more rows)

-- [2026-04-14 10:53:49] step 58
EXEC dbo.ZB6_PR_VYKL_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 30,
    @text = N'',
    @menuCode = N'ESC',
    @button = N''
GO

-- ResultSet[0] (1 rows): 
--   60,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.YAT_MENU_SELECTED" ScreenType = "60" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" ForeColor="0,0,0" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;white&quot; class=&quot;font08&quot;&gt;Vyber činnost ze seznamu&lt;/font&gt;&lt;/p&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ViewType="LargeIcon" ImageColumnName="picture" ReturnValueColumnName="code"><Column Code="Label" Text="Název" Width="100" ConfirmEAN="0"/></ListView></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Odhlášení"/><MenuItem Code="Button_Ok" Enabled="0" Text="OK"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text="Párování mobilní tiskárny"/><MenuItem Code="Button_Cust_2" Enabled="0" Checked="0" Text="Moje výkony"/></Menu></UIDefinition>

-- ResultSet[1] (30 rows): Label, Code, picture
--   Kontrola nosičů na umístění | ZHD_OBAL_KONT | 
--   Vykládka na příjmu | ZB6_PR_VYKL | vykladka_na_prijmu
--   Předpříjem 2 | ZCD_PREDPRIJEM | predprijem
--   Příjem 10 | ZD2_PRIJEM | prijem
--   AutoStore | ZCB_AS_PORT | vychystavani_z_autostore
--   Kardex | ZBG_ZAKLADACE | univerzalni
--   Naskl./Preskl. - BS,NR | ZAI_PRESKL | zaskladneni_z_prijmu
--   Přeskladnění do RP | ZEM_PRESKL | univerzalni
--   Přeskladnění bez úkolu | YVC_PRESKL_BEZ_UK | preskladneni_volne
--   Přesun nosičů | ZB4_NOSIC_PRESUN | univerzalni
--   ... (20 more rows)

-- [2026-04-14 10:53:49] step 59
EXEC dbo.YAT_MENU_SELECTED
    @okno_typ = 100,
    @deviceID = N'100',
    @actionCode = N'ZB6_PR_VYKL',
    @menuCode = N'OK',
    @trace = 0
GO

-- ResultSet[0] (1 rows): 
--   100,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_SEZN" ScreenType = "100" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font15 vmch3&quot; style=&quot;font-size:15pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Vyber doklad&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="doklad_push" AllowSendNotPresentValues="1"><Column Code="doklad" Text="Doklad" Width="500"/><Column Code="spz" Text="Reg. značka vozidla" Width="90"/><Column Code="stav" Text="Stav" Width="90"/><Column Code="prij_datum_od" Text="Vykládka od" Width="300"/><Column Code="prij_datum_do" Text="Vykládka do" Width="300"/><Column Code="nazev_par_zkr" Text="Dodavatel" Width="130"/></ListView><Button Code="Button_1" Enabled="0" Visible="0" Text="Nový doklad"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- ResultSet[1] (23 rows): doklad, spz, stav, prij_datum_od, prij_datum_do, doklad_push, nazev_par_zkr
--   10AP2600000013 / TA_AVIZO_3671573LHUO | 5I5 1209 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000013 | TA_PAR_96620547395sv
--   10AP2600000014 / TA_AVIZO_6754716QZYJ | 9G5 5648 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000014 | TA_PAR_96620547395sv
--   10AP2600000015 / TA_AVIZO_9498089WMDO | 7B0 8497 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000015 | TA_PAR_96620547395sv
--   10AP2600000016 / TA_AVIZO_1242533JWPG | 1Q5 2197 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000016 | TA_PAR_96620547395sv
--   10AP2600000017 / TA_AVIZO_2758404UJTP | 4S9 8452 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000017 | TA_PAR_96620547395sv
--   10AP2600000018 / TA_AVIZO_5877048KWZO |  | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000018 | TA_PAR_96620547395sv
--   10AP2600000038 / TA_AVIZO_8964999UHSC | 5Q0 4596 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000038 | TA_PAR_14156986071SL
--   10AP2600000039 / TA_AVIZO_9494839KJUU | 2Q3 6167 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000039 | TA_PAR_14156986071SL
--   10AP2600000040 / TA_AVIZO_4349394DQMS | 1N0 7963 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000040 | TA_PAR_14156986071SL
--   10AP2600000041 / TA_AVIZO_4495026LFNP | 1L8 6235 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000041 | TA_PAR_14156986071SL
--   ... (13 more rows)

-- [2026-04-14 10:53:49] step 60
EXEC dbo.ZB6_PR_VYKL_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 30,
    @text = N'10AP2600000077',
    @menuCode = N'OK',
    @button = N''
GO

-- ResultSet[0] (1 rows): 
--   10,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_SPZ" ScreenType = "10" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Zadej reg. značku vozidla&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Reg. značka vozidla" TextAlign="TopCenter"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" Text="0N8 2350" ConfirmEAN="1"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:53:49] step 61
EXEC dbo.ZB6_PR_VYKL_SPZ
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'0N8 2350',
    @menuCode = N'OK',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   30,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_DOPRAVCE_SEZN" ScreenType = "30" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font15 vmch3&quot; style=&quot;font-size:15pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Vyber dopravce&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="dopravce_value" AllowSendNotPresentValues="1"><Column Code="dopravce" Text="Dopravce" Width="130"/></ListView></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- ResultSet[1] (8 rows): dopravce, dopravce_value, serad
--   Geis | 0 | 0
--   DPD | 30 | 0
--   Česká pošta | 50 | 0
--   PPL | 60 | 0
--   Osobní odběr | 170 | 0
--   Interní | 190 | 0
--   Zásilkovna | 210 | 0
--   WEDO | 230 | 0

-- [2026-04-14 10:53:49] step 62
EXEC dbo.ZB6_PR_VYKL_DOPRAVCE_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 30,
    @text = N'0',
    @menuCode = N'OK'
GO

-- ResultSet[0] (1 rows): 
--   21,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_INT_STITEK" ScreenType = "21" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Zadej množství nákladových kusů a načti transportní obal&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;10AP2600000077&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad (ext.):&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;TA_AVIZO_8998816IHRD&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Reg. značka vozidla:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;0N8 2350&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Množství nákladových kusů"/><Label Code="Text_2" Enabled="1" Visible="1" Text="Kód transportního obalu"/><Label Code="Text_3" Enabled="0" Visible="0" Text="Text_3"/><Label Code="Text_4" Enabled="0" Visible="0" Text="Text 4"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" Focus="1"/><TextBox Code="Edit_text_2" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit vykládku"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Přerušit vykládku"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:53:49] step 63
EXEC dbo.ZB6_PR_VYKL_TO_INT_STITEK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'1',
    @text2 = N'TO00486',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   30,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_TYP" ScreenType = "30" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font15 vmch3&quot; style=&quot;font-size:15pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Vyber typ obalu&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="obal_typ_kod" AllowSendNotPresentValues="1"><Column Code="obal_typ_kod" Text="Kód typu obalu" Width="130"/><Column Code="nazev" Text="Název" Width="130"/></ListView></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Nevratný"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- ResultSet[1] (1 rows): obal_typ_kod, nazev
--   EURO_DMG             | Europaleta - poškozeno

-- [2026-04-14 10:53:49] step 64
EXEC dbo.ZB6_PR_VYKL_TO_TYP
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 30,
    @text = N'EURO_DMG',
    @menuCode = N'OK'
GO

-- ResultSet[0] (1 rows): 
--   10,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_UM" ScreenType = "10" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti cílové umístění transportního obalu&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Kód T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;TO00486&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Množství nákladových kusů:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;1&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód umístění" TextAlign="TopCenter"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:49] step 65
EXEC dbo.ZB6_PR_VYKL_TO_UM
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'PP.05',
    @menuCode = N'OK',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   21,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_INT_STITEK" ScreenType = "21" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Zadej množství nákladových kusů a načti transportní obal&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;10AP2600000077&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad (ext.):&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;TA_AVIZO_8998816IHRD&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Reg. značka vozidla:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;0N8 2350&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Množství nákladových kusů"/><Label Code="Text_2" Enabled="1" Visible="1" Text="Kód transportního obalu"/><Label Code="Text_3" Enabled="0" Visible="0" Text="Text_3"/><Label Code="Text_4" Enabled="0" Visible="0" Text="Text 4"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" Focus="1"/><TextBox Code="Edit_text_2" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit vykládku"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Přerušit vykládku"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:53:49] step 66
EXEC dbo.ZB6_PR_VYKL_TO_INT_STITEK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'',
    @button = N'BUTTON_1',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   80,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_KONEC_INFO" ScreenType = "80" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načetl jsi všechny transportní obaly z vykládky?&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;10AP2600000077&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad (ext.):&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;TA_AVIZO_8998816IHRD&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Reg. značka vozidla:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;0N8 2350&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;1&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Celkový počet N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;1&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><TextBox Code="Edit_text_1" Enabled="0" Visible="0" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Tisk seznamu T.O."/><Button Code="Button_2" Enabled="0" Visible="0" Text="Button_2"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="Ano"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Ne"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:53:49] step 67
EXEC dbo.ZB6_PR_VYKL_TO_KONEC_INFO
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 50,
    @text = N'',
    @menuCode = N'ESC',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   21,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_INT_STITEK" ScreenType = "21" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Zadej množství nákladových kusů a načti transportní obal&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;10AP2600000077&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad (ext.):&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;TA_AVIZO_8998816IHRD&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Reg. značka vozidla:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;0N8 2350&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Množství nákladových kusů"/><Label Code="Text_2" Enabled="1" Visible="1" Text="Kód transportního obalu"/><Label Code="Text_3" Enabled="0" Visible="0" Text="Text_3"/><Label Code="Text_4" Enabled="0" Visible="0" Text="Text 4"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" Focus="1"/><TextBox Code="Edit_text_2" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit vykládku"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Přerušit vykládku"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:53:49] step 68
EXEC dbo.ZB6_PR_VYKL_TO_INT_STITEK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'1',
    @text2 = N'TO14135',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   30,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_TYP" ScreenType = "30" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font15 vmch3&quot; style=&quot;font-size:15pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Vyber typ obalu&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="obal_typ_kod" AllowSendNotPresentValues="1"><Column Code="obal_typ_kod" Text="Kód typu obalu" Width="130"/><Column Code="nazev" Text="Název" Width="130"/></ListView></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Nevratný"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- ResultSet[1] (1 rows): obal_typ_kod, nazev
--   EURO_DMG             | Europaleta - poškozeno

-- [2026-04-14 10:53:49] step 69
EXEC dbo.ZB6_PR_VYKL_TO_TYP
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 30,
    @text = N'EURO_DMG',
    @menuCode = N'OK'
GO

-- ResultSet[0] (1 rows): 
--   10,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_UM" ScreenType = "10" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti cílové umístění transportního obalu&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Kód T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;TO14135&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Množství nákladových kusů:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;1&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód umístění" TextAlign="TopCenter"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:49] step 70
EXEC dbo.ZB6_PR_VYKL_TO_UM
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'PP.05',
    @menuCode = N'OK',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   21,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_INT_STITEK" ScreenType = "21" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Zadej množství nákladových kusů a načti transportní obal&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;10AP2600000077&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad (ext.):&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;TA_AVIZO_8998816IHRD&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Reg. značka vozidla:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;0N8 2350&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Množství nákladových kusů"/><Label Code="Text_2" Enabled="1" Visible="1" Text="Kód transportního obalu"/><Label Code="Text_3" Enabled="0" Visible="0" Text="Text_3"/><Label Code="Text_4" Enabled="0" Visible="0" Text="Text 4"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" Focus="1"/><TextBox Code="Edit_text_2" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit vykládku"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Přerušit vykládku"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:53:49] step 71
EXEC dbo.ZB6_PR_VYKL_TO_INT_STITEK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'',
    @button = N'BUTTON_1',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   80,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_KONEC_INFO" ScreenType = "80" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načetl jsi všechny transportní obaly z vykládky?&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;10AP2600000077&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad (ext.):&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;TA_AVIZO_8998816IHRD&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Reg. značka vozidla:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;0N8 2350&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;2&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Celkový počet N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;2&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><TextBox Code="Edit_text_1" Enabled="0" Visible="0" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Tisk seznamu T.O."/><Button Code="Button_2" Enabled="0" Visible="0" Text="Button_2"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="Ano"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Ne"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:53:49] step 72
EXEC dbo.ZB6_PR_VYKL_TO_KONEC_INFO
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 50,
    @text = N'',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   100,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_SEZN" ScreenType = "100" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font15 vmch3&quot; style=&quot;font-size:15pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Vyber doklad&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="doklad_push" AllowSendNotPresentValues="1"><Column Code="doklad" Text="Doklad" Width="500"/><Column Code="spz" Text="Reg. značka vozidla" Width="90"/><Column Code="stav" Text="Stav" Width="90"/><Column Code="prij_datum_od" Text="Vykládka od" Width="300"/><Column Code="prij_datum_do" Text="Vykládka do" Width="300"/><Column Code="nazev_par_zkr" Text="Dodavatel" Width="130"/></ListView><Button Code="Button_1" Enabled="0" Visible="0" Text="Nový doklad"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- ResultSet[1] (22 rows): doklad, spz, stav, prij_datum_od, prij_datum_do, doklad_push, nazev_par_zkr
--   10AP2600000013 / TA_AVIZO_3671573LHUO | 5I5 1209 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000013 | TA_PAR_96620547395sv
--   10AP2600000014 / TA_AVIZO_6754716QZYJ | 9G5 5648 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000014 | TA_PAR_96620547395sv
--   10AP2600000015 / TA_AVIZO_9498089WMDO | 7B0 8497 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000015 | TA_PAR_96620547395sv
--   10AP2600000016 / TA_AVIZO_1242533JWPG | 1Q5 2197 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000016 | TA_PAR_96620547395sv
--   10AP2600000017 / TA_AVIZO_2758404UJTP | 4S9 8452 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000017 | TA_PAR_96620547395sv
--   10AP2600000018 / TA_AVIZO_5877048KWZO |  | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000018 | TA_PAR_96620547395sv
--   10AP2600000038 / TA_AVIZO_8964999UHSC | 5Q0 4596 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000038 | TA_PAR_14156986071SL
--   10AP2600000039 / TA_AVIZO_9494839KJUU | 2Q3 6167 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000039 | TA_PAR_14156986071SL
--   10AP2600000040 / TA_AVIZO_4349394DQMS | 1N0 7963 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000040 | TA_PAR_14156986071SL
--   10AP2600000041 / TA_AVIZO_4495026LFNP | 1L8 6235 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000041 | TA_PAR_14156986071SL
--   ... (12 more rows)

-- [2026-04-14 10:53:49] step 73
EXEC dbo.ZB6_PR_VYKL_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 30,
    @text = N'',
    @menuCode = N'ESC',
    @button = N''
GO

-- ResultSet[0] (1 rows): 
--   60,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.YAT_MENU_SELECTED" ScreenType = "60" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" ForeColor="0,0,0" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;white&quot; class=&quot;font08&quot;&gt;Vyber činnost ze seznamu&lt;/font&gt;&lt;/p&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ViewType="LargeIcon" ImageColumnName="picture" ReturnValueColumnName="code"><Column Code="Label" Text="Název" Width="100" ConfirmEAN="0"/></ListView></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Odhlášení"/><MenuItem Code="Button_Ok" Enabled="0" Text="OK"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text="Párování mobilní tiskárny"/><MenuItem Code="Button_Cust_2" Enabled="0" Checked="0" Text="Moje výkony"/></Menu></UIDefinition>

-- ResultSet[1] (30 rows): Label, Code, picture
--   Kontrola nosičů na umístění | ZHD_OBAL_KONT | 
--   Vykládka na příjmu | ZB6_PR_VYKL | vykladka_na_prijmu
--   Předpříjem 2 | ZCD_PREDPRIJEM | predprijem
--   Příjem 10 | ZD2_PRIJEM | prijem
--   AutoStore | ZCB_AS_PORT | vychystavani_z_autostore
--   Kardex | ZBG_ZAKLADACE | univerzalni
--   Naskl./Preskl. - BS,NR | ZAI_PRESKL | zaskladneni_z_prijmu
--   Přeskladnění do RP | ZEM_PRESKL | univerzalni
--   Přeskladnění bez úkolu | YVC_PRESKL_BEZ_UK | preskladneni_volne
--   Přesun nosičů | ZB4_NOSIC_PRESUN | univerzalni
--   ... (20 more rows)

-- [2026-04-14 10:53:50] step 74
EXEC dbo.YAT_MENU_SELECTED
    @okno_typ = 100,
    @deviceID = N'100',
    @actionCode = N'ZB6_PR_VYKL',
    @menuCode = N'OK',
    @trace = 0
GO

-- ResultSet[0] (1 rows): 
--   100,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_SEZN" ScreenType = "100" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font15 vmch3&quot; style=&quot;font-size:15pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Vyber doklad&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="doklad_push" AllowSendNotPresentValues="1"><Column Code="doklad" Text="Doklad" Width="500"/><Column Code="spz" Text="Reg. značka vozidla" Width="90"/><Column Code="stav" Text="Stav" Width="90"/><Column Code="prij_datum_od" Text="Vykládka od" Width="300"/><Column Code="prij_datum_do" Text="Vykládka do" Width="300"/><Column Code="nazev_par_zkr" Text="Dodavatel" Width="130"/></ListView><Button Code="Button_1" Enabled="0" Visible="0" Text="Nový doklad"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- ResultSet[1] (22 rows): doklad, spz, stav, prij_datum_od, prij_datum_do, doklad_push, nazev_par_zkr
--   10AP2600000013 / TA_AVIZO_3671573LHUO | 5I5 1209 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000013 | TA_PAR_96620547395sv
--   10AP2600000014 / TA_AVIZO_6754716QZYJ | 9G5 5648 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000014 | TA_PAR_96620547395sv
--   10AP2600000015 / TA_AVIZO_9498089WMDO | 7B0 8497 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000015 | TA_PAR_96620547395sv
--   10AP2600000016 / TA_AVIZO_1242533JWPG | 1Q5 2197 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000016 | TA_PAR_96620547395sv
--   10AP2600000017 / TA_AVIZO_2758404UJTP | 4S9 8452 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000017 | TA_PAR_96620547395sv
--   10AP2600000018 / TA_AVIZO_5877048KWZO |  | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000018 | TA_PAR_96620547395sv
--   10AP2600000038 / TA_AVIZO_8964999UHSC | 5Q0 4596 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000038 | TA_PAR_14156986071SL
--   10AP2600000039 / TA_AVIZO_9494839KJUU | 2Q3 6167 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000039 | TA_PAR_14156986071SL
--   10AP2600000040 / TA_AVIZO_4349394DQMS | 1N0 7963 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000040 | TA_PAR_14156986071SL
--   10AP2600000041 / TA_AVIZO_4495026LFNP | 1L8 6235 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000041 | TA_PAR_14156986071SL
--   ... (12 more rows)

-- [2026-04-14 10:53:50] step 75
EXEC dbo.ZB6_PR_VYKL_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 30,
    @text = N'10AP2600000078',
    @menuCode = N'OK',
    @button = N''
GO

-- ResultSet[0] (1 rows): 
--   10,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_SPZ" ScreenType = "10" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Zadej reg. značku vozidla&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Reg. značka vozidla" TextAlign="TopCenter"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" Text="" ConfirmEAN="1"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:53:50] step 76
EXEC dbo.ZB6_PR_VYKL_SPZ
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'3W4 9571',
    @menuCode = N'OK',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   30,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_DOPRAVCE_SEZN" ScreenType = "30" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font15 vmch3&quot; style=&quot;font-size:15pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Vyber dopravce&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="dopravce_value" AllowSendNotPresentValues="1"><Column Code="dopravce" Text="Dopravce" Width="130"/></ListView></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- ResultSet[1] (8 rows): dopravce, dopravce_value, serad
--   Geis | 0 | 0
--   DPD | 30 | 0
--   Česká pošta | 50 | 0
--   PPL | 60 | 0
--   Osobní odběr | 170 | 0
--   Interní | 190 | 0
--   Zásilkovna | 210 | 0
--   WEDO | 230 | 0

-- [2026-04-14 10:53:50] step 77
EXEC dbo.ZB6_PR_VYKL_DOPRAVCE_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 30,
    @text = N'0',
    @menuCode = N'OK'
GO

-- ResultSet[0] (1 rows): 
--   21,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_INT_STITEK" ScreenType = "21" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Zadej množství nákladových kusů a načti transportní obal&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;10AP2600000078&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad (ext.):&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;TA_AVIZO_4429967WARY&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Reg. značka vozidla:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;3W4 9571&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Množství nákladových kusů"/><Label Code="Text_2" Enabled="1" Visible="1" Text="Kód transportního obalu"/><Label Code="Text_3" Enabled="0" Visible="0" Text="Text_3"/><Label Code="Text_4" Enabled="0" Visible="0" Text="Text 4"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" Focus="1"/><TextBox Code="Edit_text_2" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit vykládku"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Přerušit vykládku"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:53:50] step 78
EXEC dbo.ZB6_PR_VYKL_TO_INT_STITEK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'2',
    @text2 = N'TO75778',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   30,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_TYP" ScreenType = "30" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font15 vmch3&quot; style=&quot;font-size:15pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Vyber typ obalu&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="obal_typ_kod" AllowSendNotPresentValues="1"><Column Code="obal_typ_kod" Text="Kód typu obalu" Width="130"/><Column Code="nazev" Text="Název" Width="130"/></ListView></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Nevratný"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- ResultSet[1] (1 rows): obal_typ_kod, nazev
--   EURO_DMG             | Europaleta - poškozeno

-- [2026-04-14 10:53:50] step 79
EXEC dbo.ZB6_PR_VYKL_TO_TYP
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 30,
    @text = N'EURO_DMG',
    @menuCode = N'OK'
GO

-- ResultSet[0] (1 rows): 
--   10,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_UM" ScreenType = "10" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti cílové umístění transportního obalu&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Kód T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;TO75778&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Množství nákladových kusů:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;2&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód umístění" TextAlign="TopCenter"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:50] step 80
EXEC dbo.ZB6_PR_VYKL_TO_UM
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'PP.08',
    @menuCode = N'OK',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   21,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_INT_STITEK" ScreenType = "21" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Zadej množství nákladových kusů a načti transportní obal&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;10AP2600000078&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad (ext.):&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;TA_AVIZO_4429967WARY&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Reg. značka vozidla:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;3W4 9571&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Množství nákladových kusů"/><Label Code="Text_2" Enabled="1" Visible="1" Text="Kód transportního obalu"/><Label Code="Text_3" Enabled="0" Visible="0" Text="Text_3"/><Label Code="Text_4" Enabled="0" Visible="0" Text="Text 4"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" Focus="1"/><TextBox Code="Edit_text_2" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit vykládku"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Přerušit vykládku"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:53:50] step 81
EXEC dbo.ZB6_PR_VYKL_TO_INT_STITEK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'',
    @button = N'BUTTON_1',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   80,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_KONEC_INFO" ScreenType = "80" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načetl jsi všechny transportní obaly z vykládky?&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;10AP2600000078&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad (ext.):&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;TA_AVIZO_4429967WARY&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Reg. značka vozidla:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;3W4 9571&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;1&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Celkový počet N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;2&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><TextBox Code="Edit_text_1" Enabled="0" Visible="0" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Tisk seznamu T.O."/><Button Code="Button_2" Enabled="0" Visible="0" Text="Button_2"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="Ano"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Ne"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:53:50] step 82
EXEC dbo.ZB6_PR_VYKL_TO_KONEC_INFO
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 50,
    @text = N'',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   100,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_SEZN" ScreenType = "100" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font15 vmch3&quot; style=&quot;font-size:15pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Vyber doklad&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="doklad_push" AllowSendNotPresentValues="1"><Column Code="doklad" Text="Doklad" Width="500"/><Column Code="spz" Text="Reg. značka vozidla" Width="90"/><Column Code="stav" Text="Stav" Width="90"/><Column Code="prij_datum_od" Text="Vykládka od" Width="300"/><Column Code="prij_datum_do" Text="Vykládka do" Width="300"/><Column Code="nazev_par_zkr" Text="Dodavatel" Width="130"/></ListView><Button Code="Button_1" Enabled="0" Visible="0" Text="Nový doklad"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- ResultSet[1] (21 rows): doklad, spz, stav, prij_datum_od, prij_datum_do, doklad_push, nazev_par_zkr
--   10AP2600000013 / TA_AVIZO_3671573LHUO | 5I5 1209 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000013 | TA_PAR_96620547395sv
--   10AP2600000014 / TA_AVIZO_6754716QZYJ | 9G5 5648 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000014 | TA_PAR_96620547395sv
--   10AP2600000015 / TA_AVIZO_9498089WMDO | 7B0 8497 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000015 | TA_PAR_96620547395sv
--   10AP2600000016 / TA_AVIZO_1242533JWPG | 1Q5 2197 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000016 | TA_PAR_96620547395sv
--   10AP2600000017 / TA_AVIZO_2758404UJTP | 4S9 8452 | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000017 | TA_PAR_96620547395sv
--   10AP2600000018 / TA_AVIZO_5877048KWZO |  | Pořízený | 09.04.2026 00:00:00 | 09.04.2026 00:00:00 | 10AP2600000018 | TA_PAR_96620547395sv
--   10AP2600000038 / TA_AVIZO_8964999UHSC | 5Q0 4596 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000038 | TA_PAR_14156986071SL
--   10AP2600000039 / TA_AVIZO_9494839KJUU | 2Q3 6167 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000039 | TA_PAR_14156986071SL
--   10AP2600000040 / TA_AVIZO_4349394DQMS | 1N0 7963 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000040 | TA_PAR_14156986071SL
--   10AP2600000041 / TA_AVIZO_4495026LFNP | 1L8 6235 | Pořízený | 13.04.2026 00:00:00 | 13.04.2026 00:00:00 | 10AP2600000041 | TA_PAR_14156986071SL
--   ... (11 more rows)

-- [2026-04-14 10:53:50] step 83
EXEC dbo.ZB6_PR_VYKL_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 30,
    @text = N'',
    @menuCode = N'ESC',
    @button = N''
GO

-- ResultSet[0] (1 rows): 
--   60,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.YAT_MENU_SELECTED" ScreenType = "60" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" ForeColor="0,0,0" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;white&quot; class=&quot;font08&quot;&gt;Vyber činnost ze seznamu&lt;/font&gt;&lt;/p&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ViewType="LargeIcon" ImageColumnName="picture" ReturnValueColumnName="code"><Column Code="Label" Text="Název" Width="100" ConfirmEAN="0"/></ListView></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Odhlášení"/><MenuItem Code="Button_Ok" Enabled="0" Text="OK"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text="Párování mobilní tiskárny"/><MenuItem Code="Button_Cust_2" Enabled="0" Checked="0" Text="Moje výkony"/></Menu></UIDefinition>

-- ResultSet[1] (30 rows): Label, Code, picture
--   Kontrola nosičů na umístění | ZHD_OBAL_KONT | 
--   Vykládka na příjmu | ZB6_PR_VYKL | vykladka_na_prijmu
--   Předpříjem 2 | ZCD_PREDPRIJEM | predprijem
--   Příjem 10 | ZD2_PRIJEM | prijem
--   AutoStore | ZCB_AS_PORT | vychystavani_z_autostore
--   Kardex | ZBG_ZAKLADACE | univerzalni
--   Naskl./Preskl. - BS,NR | ZAI_PRESKL | zaskladneni_z_prijmu
--   Přeskladnění do RP | ZEM_PRESKL | univerzalni
--   Přeskladnění bez úkolu | YVC_PRESKL_BEZ_UK | preskladneni_volne
--   Přesun nosičů | ZB4_NOSIC_PRESUN | univerzalni
--   ... (20 more rows)

-- [2026-04-14 10:53:50] step 84
EXEC dbo.YAT_MENU_SELECTED
    @okno_typ = 100,
    @deviceID = N'100',
    @actionCode = N'ZCD_PREDPRIJEM',
    @menuCode = N'OK',
    @trace = 0
GO

-- ResultSet[0] (1 rows): 
--   20,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_TO" ScreenType = "20" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti transportní obal&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód transportního obalu"/><Label Code="Text_2" Enabled="0" Visible="0" Text=""/><Label Code="Text_3" Enabled="0" Visible="0" Text=""/><Label Code="Text_4" Enabled="0" Visible="0" Text=""/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:50] step 85
EXEC dbo.ZCD_PREDPRIJEM_TO
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 20,
    @text1 = N'TO11128',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'OK',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   22,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK" ScreenType = "22" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti nákladový kus z transportního obalu&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:#E14848&quot;&gt;&lt;b&gt;TO11128&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;N.K. z vykládky:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 0&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Zbývá N.K. na T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód nákladového kusu"/><Label Code="Text_2" Enabled="0" Visible="0" Text="Kód (ext.) N.K."/><Label Code="Text_3" Enabled="0" Visible="0"/><Label Code="Text_4" Enabled="0" Visible="0"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit T.O."/><Button Code="Button_2" Enabled="1" Visible="1" Text="1 Nákladový kus"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:50] step 86
EXEC dbo.ZCD_PREDPRIJEM_NK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'NK04358',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   110,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK_PR_SEZN" ScreenType = "110" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;10&quot; color=&quot;black&quot; class=&quot;font10&quot;&gt;Vyber příjemku pro nákladový kus&lt;br&gt;&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;11&quot; color=&quot;red&quot; class=&quot;font11&quot;&gt;NK04358&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="doklad" AllowSendNotPresentValues="1"><Column Code="par_nazev" Text="Partner" Width="130"/><Column Code="par_doklad" Text="Doklad ext. IS" Width="90"/><Column Code="prij_datum" Text="Plán. datum příjmu" Width="90"/><Column Code="doklad" Text="Doklad" Width="90"/></ListView><Button Code="Button_1" Enabled="1" Visible="1" Text="Karanténa"/><Button Code="Button_2" Enabled="1" Visible="1" Text="Všechny doklady"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="1" Checked="1" Text="Položky dokladu"/></Menu></UIDefinition>

-- ResultSet[1] (1 rows): par_nazev, par_doklad, prij_datum, doklad
--   TA_PAR_60904641261LkHn | PRYJW / 20227        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000074     

-- [2026-04-14 10:53:50] step 87
EXEC dbo.ZCD_PREDPRIJEM_NK_PR_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 100,
    @text = N'10PR22600000074',
    @menuCode = N'OK',
    @button = N''
GO

-- ResultSet[0] (1 rows): 
--   70,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK_UM_CIL" ScreenType = "70" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;black&quot; class=&quot;font16&quot;&gt;Načti transportní obal a odlož na něj nákladový kus&lt;br&gt;&lt;br&gt;&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;div style=&quot;margin:0.2em;text-align:left;margin-left:10px;&quot;&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Nákladový kus:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font14&quot; style=&quot;color:red; font-size:14pt;&quot;&gt;&lt;b&gt; NK04358&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód transportního obalu"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Poškozeno"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="Hotovo"/><MenuItem Code="Button_Esc" Enabled="0" Checked="0" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:50] step 88
EXEC dbo.ZCD_PREDPRIJEM_NK_UM_CIL
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'TO11128',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   22,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK" ScreenType = "22" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti nákladový kus z transportního obalu&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:#E14848&quot;&gt;&lt;b&gt;TO11128&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;N.K. z vykládky:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Zbývá N.K. na T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt; 0&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód nákladového kusu"/><Label Code="Text_2" Enabled="0" Visible="0" Text="Kód (ext.) N.K."/><Label Code="Text_3" Enabled="0" Visible="0"/><Label Code="Text_4" Enabled="0" Visible="0"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit T.O."/><Button Code="Button_2" Enabled="0" Visible="0" Text="1 Nákladový kus"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:50] step 89
EXEC dbo.ZCD_PREDPRIJEM_NK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'',
    @button = N'BUTTON_1',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   70,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_TO_KONEC_UM" ScreenType = "70" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;black&quot; class=&quot;font16&quot;&gt;Načti umístění pro odložení transportního obalu&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;red&quot; class=&quot;font16&quot;&gt;TO11128&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;div style=&quot;margin:0.2em;text-align:left;margin-left:10px;&quot;&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;N.K. z vykládky:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:black; font-size:12pt;&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Načtené N.K.:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:black; font-size:12pt;&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Zbývá N.K. na T.O.:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:red; font-size:12pt;&quot;&gt;&lt;b&gt; 0&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Umístění"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Vratné obaly"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:50] step 90
EXEC dbo.ZCD_PREDPRIJEM_TO_KONEC_UM
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'PP.01',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   20,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_TO" ScreenType = "20" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti transportní obal&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód transportního obalu"/><Label Code="Text_2" Enabled="0" Visible="0" Text=""/><Label Code="Text_3" Enabled="0" Visible="0" Text=""/><Label Code="Text_4" Enabled="0" Visible="0" Text=""/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:51] step 91
EXEC dbo.ZCD_PREDPRIJEM_TO
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 20,
    @text1 = N'',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'ESC',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   60,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.YAT_MENU_SELECTED" ScreenType = "60" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" ForeColor="0,0,0" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;white&quot; class=&quot;font08&quot;&gt;Vyber činnost ze seznamu&lt;/font&gt;&lt;/p&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ViewType="LargeIcon" ImageColumnName="picture" ReturnValueColumnName="code"><Column Code="Label" Text="Název" Width="100" ConfirmEAN="0"/></ListView></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Odhlášení"/><MenuItem Code="Button_Ok" Enabled="0" Text="OK"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text="Párování mobilní tiskárny"/><MenuItem Code="Button_Cust_2" Enabled="0" Checked="0" Text="Moje výkony"/></Menu></UIDefinition>

-- ResultSet[1] (30 rows): Label, Code, picture
--   Kontrola nosičů na umístění | ZHD_OBAL_KONT | 
--   Vykládka na příjmu | ZB6_PR_VYKL | vykladka_na_prijmu
--   Předpříjem 2 | ZCD_PREDPRIJEM | predprijem
--   Příjem 10 | ZD2_PRIJEM | prijem
--   AutoStore | ZCB_AS_PORT | vychystavani_z_autostore
--   Kardex | ZBG_ZAKLADACE | univerzalni
--   Naskl./Preskl. - BS,NR | ZAI_PRESKL | zaskladneni_z_prijmu
--   Přeskladnění do RP | ZEM_PRESKL | univerzalni
--   Přeskladnění bez úkolu | YVC_PRESKL_BEZ_UK | preskladneni_volne
--   Přesun nosičů | ZB4_NOSIC_PRESUN | univerzalni
--   ... (20 more rows)

-- [2026-04-14 10:53:51] step 92
EXEC dbo.YAT_MENU_SELECTED
    @okno_typ = 100,
    @deviceID = N'100',
    @actionCode = N'ZCD_PREDPRIJEM',
    @menuCode = N'OK',
    @trace = 0
GO

-- ResultSet[0] (1 rows): 
--   20,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_TO" ScreenType = "20" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti transportní obal&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód transportního obalu"/><Label Code="Text_2" Enabled="0" Visible="0" Text=""/><Label Code="Text_3" Enabled="0" Visible="0" Text=""/><Label Code="Text_4" Enabled="0" Visible="0" Text=""/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:51] step 93
EXEC dbo.ZCD_PREDPRIJEM_TO
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 20,
    @text1 = N'TO24367',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'OK',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   22,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK" ScreenType = "22" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti nákladový kus z transportního obalu&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:#E14848&quot;&gt;&lt;b&gt;TO24367&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;N.K. z vykládky:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 2&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 0&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Zbývá N.K. na T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt; 2&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód nákladového kusu"/><Label Code="Text_2" Enabled="0" Visible="0" Text="Kód (ext.) N.K."/><Label Code="Text_3" Enabled="0" Visible="0"/><Label Code="Text_4" Enabled="0" Visible="0"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit T.O."/><Button Code="Button_2" Enabled="1" Visible="1" Text="1 Nákladový kus"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:51] step 94
EXEC dbo.ZCD_PREDPRIJEM_NK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'NK18032',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   110,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK_PR_SEZN" ScreenType = "110" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;10&quot; color=&quot;black&quot; class=&quot;font10&quot;&gt;Vyber příjemku pro nákladový kus&lt;br&gt;&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;11&quot; color=&quot;red&quot; class=&quot;font11&quot;&gt;NK18032&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="doklad" AllowSendNotPresentValues="1"><Column Code="par_nazev" Text="Partner" Width="130"/><Column Code="par_doklad" Text="Doklad ext. IS" Width="90"/><Column Code="prij_datum" Text="Plán. datum příjmu" Width="90"/><Column Code="doklad" Text="Doklad" Width="90"/></ListView><Button Code="Button_1" Enabled="1" Visible="1" Text="Karanténa"/><Button Code="Button_2" Enabled="1" Visible="1" Text="Všechny doklady"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="1" Checked="1" Text="Položky dokladu"/></Menu></UIDefinition>

-- ResultSet[1] (1 rows): par_nazev, par_doklad, prij_datum, doklad
--   TA_PAR_60904641261LkHn | PRZBR / 83208        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000075     

-- [2026-04-14 10:53:51] step 95
EXEC dbo.ZCD_PREDPRIJEM_NK_PR_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 100,
    @text = N'10PR22600000075',
    @menuCode = N'OK',
    @button = N''
GO

-- ResultSet[0] (1 rows): 
--   70,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK_UM_CIL" ScreenType = "70" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;black&quot; class=&quot;font16&quot;&gt;Načti transportní obal a odlož na něj nákladový kus&lt;br&gt;&lt;br&gt;&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;div style=&quot;margin:0.2em;text-align:left;margin-left:10px;&quot;&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Nákladový kus:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font14&quot; style=&quot;color:red; font-size:14pt;&quot;&gt;&lt;b&gt; NK18032&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód transportního obalu"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Poškozeno"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="Hotovo"/><MenuItem Code="Button_Esc" Enabled="0" Checked="0" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:51] step 96
EXEC dbo.ZCD_PREDPRIJEM_NK_UM_CIL
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'TO24367',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   22,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK" ScreenType = "22" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti nákladový kus z transportního obalu&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:#E14848&quot;&gt;&lt;b&gt;TO24367&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;N.K. z vykládky:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 2&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Zbývá N.K. na T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód nákladového kusu"/><Label Code="Text_2" Enabled="0" Visible="0" Text="Kód (ext.) N.K."/><Label Code="Text_3" Enabled="0" Visible="0"/><Label Code="Text_4" Enabled="0" Visible="0"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit T.O."/><Button Code="Button_2" Enabled="0" Visible="0" Text="1 Nákladový kus"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:51] step 97
EXEC dbo.ZCD_PREDPRIJEM_NK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'NK82784',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   110,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK_PR_SEZN" ScreenType = "110" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;10&quot; color=&quot;black&quot; class=&quot;font10&quot;&gt;Vyber příjemku pro nákladový kus&lt;br&gt;&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;11&quot; color=&quot;red&quot; class=&quot;font11&quot;&gt;NK82784&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="doklad" AllowSendNotPresentValues="1"><Column Code="par_nazev" Text="Partner" Width="130"/><Column Code="par_doklad" Text="Doklad ext. IS" Width="90"/><Column Code="prij_datum" Text="Plán. datum příjmu" Width="90"/><Column Code="doklad" Text="Doklad" Width="90"/></ListView><Button Code="Button_1" Enabled="1" Visible="1" Text="Karanténa"/><Button Code="Button_2" Enabled="1" Visible="1" Text="Všechny doklady"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="1" Checked="1" Text="Položky dokladu"/></Menu></UIDefinition>

-- ResultSet[1] (1 rows): par_nazev, par_doklad, prij_datum, doklad
--   TA_PAR_60904641261LkHn | PRZBR / 83208        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000075     

-- [2026-04-14 10:53:51] step 98
EXEC dbo.ZCD_PREDPRIJEM_NK_PR_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 100,
    @text = N'10PR22600000075',
    @menuCode = N'OK',
    @button = N''
GO

-- ResultSet[0] (1 rows): 
--   70,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK_UM_CIL" ScreenType = "70" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;black&quot; class=&quot;font16&quot;&gt;Načti transportní obal a odlož na něj nákladový kus&lt;br&gt;&lt;br&gt;&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;div style=&quot;margin:0.2em;text-align:left;margin-left:10px;&quot;&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Nákladový kus:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font14&quot; style=&quot;color:red; font-size:14pt;&quot;&gt;&lt;b&gt; NK82784&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód transportního obalu"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Poškozeno"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="Hotovo"/><MenuItem Code="Button_Esc" Enabled="0" Checked="0" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:51] step 99
EXEC dbo.ZCD_PREDPRIJEM_NK_UM_CIL
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'TO24367',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   22,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK" ScreenType = "22" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti nákladový kus z transportního obalu&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:#E14848&quot;&gt;&lt;b&gt;TO24367&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;N.K. z vykládky:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 2&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 2&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Zbývá N.K. na T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt; 0&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód nákladového kusu"/><Label Code="Text_2" Enabled="0" Visible="0" Text="Kód (ext.) N.K."/><Label Code="Text_3" Enabled="0" Visible="0"/><Label Code="Text_4" Enabled="0" Visible="0"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit T.O."/><Button Code="Button_2" Enabled="0" Visible="0" Text="1 Nákladový kus"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:51] step 100
EXEC dbo.ZCD_PREDPRIJEM_NK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'',
    @button = N'BUTTON_1',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   70,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_TO_KONEC_UM" ScreenType = "70" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;black&quot; class=&quot;font16&quot;&gt;Načti umístění pro odložení transportního obalu&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;red&quot; class=&quot;font16&quot;&gt;TO24367&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;div style=&quot;margin:0.2em;text-align:left;margin-left:10px;&quot;&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;N.K. z vykládky:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:black; font-size:12pt;&quot;&gt;&lt;b&gt; 2&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Načtené N.K.:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:black; font-size:12pt;&quot;&gt;&lt;b&gt; 2&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Zbývá N.K. na T.O.:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:red; font-size:12pt;&quot;&gt;&lt;b&gt; 0&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Umístění"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Vratné obaly"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:51] step 101
EXEC dbo.ZCD_PREDPRIJEM_TO_KONEC_UM
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'PP.02',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   20,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_TO" ScreenType = "20" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti transportní obal&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód transportního obalu"/><Label Code="Text_2" Enabled="0" Visible="0" Text=""/><Label Code="Text_3" Enabled="0" Visible="0" Text=""/><Label Code="Text_4" Enabled="0" Visible="0" Text=""/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:51] step 102
EXEC dbo.ZCD_PREDPRIJEM_TO
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 20,
    @text1 = N'',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'ESC',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   60,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.YAT_MENU_SELECTED" ScreenType = "60" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" ForeColor="0,0,0" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;white&quot; class=&quot;font08&quot;&gt;Vyber činnost ze seznamu&lt;/font&gt;&lt;/p&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ViewType="LargeIcon" ImageColumnName="picture" ReturnValueColumnName="code"><Column Code="Label" Text="Název" Width="100" ConfirmEAN="0"/></ListView></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Odhlášení"/><MenuItem Code="Button_Ok" Enabled="0" Text="OK"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text="Párování mobilní tiskárny"/><MenuItem Code="Button_Cust_2" Enabled="0" Checked="0" Text="Moje výkony"/></Menu></UIDefinition>

-- ResultSet[1] (30 rows): Label, Code, picture
--   Kontrola nosičů na umístění | ZHD_OBAL_KONT | 
--   Vykládka na příjmu | ZB6_PR_VYKL | vykladka_na_prijmu
--   Předpříjem 2 | ZCD_PREDPRIJEM | predprijem
--   Příjem 10 | ZD2_PRIJEM | prijem
--   AutoStore | ZCB_AS_PORT | vychystavani_z_autostore
--   Kardex | ZBG_ZAKLADACE | univerzalni
--   Naskl./Preskl. - BS,NR | ZAI_PRESKL | zaskladneni_z_prijmu
--   Přeskladnění do RP | ZEM_PRESKL | univerzalni
--   Přeskladnění bez úkolu | YVC_PRESKL_BEZ_UK | preskladneni_volne
--   Přesun nosičů | ZB4_NOSIC_PRESUN | univerzalni
--   ... (20 more rows)

-- [2026-04-14 10:53:51] step 103
EXEC dbo.YAT_MENU_SELECTED
    @okno_typ = 100,
    @deviceID = N'100',
    @actionCode = N'ZCD_PREDPRIJEM',
    @menuCode = N'OK',
    @trace = 0
GO

-- ResultSet[0] (1 rows): 
--   20,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_TO" ScreenType = "20" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti transportní obal&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód transportního obalu"/><Label Code="Text_2" Enabled="0" Visible="0" Text=""/><Label Code="Text_3" Enabled="0" Visible="0" Text=""/><Label Code="Text_4" Enabled="0" Visible="0" Text=""/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:51] step 104
EXEC dbo.ZCD_PREDPRIJEM_TO
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 20,
    @text1 = N'TO66644',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'OK',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   22,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK" ScreenType = "22" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti nákladový kus z transportního obalu&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:#E14848&quot;&gt;&lt;b&gt;TO66644&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;N.K. z vykládky:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 2&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 0&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Zbývá N.K. na T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt; 2&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód nákladového kusu"/><Label Code="Text_2" Enabled="0" Visible="0" Text="Kód (ext.) N.K."/><Label Code="Text_3" Enabled="0" Visible="0"/><Label Code="Text_4" Enabled="0" Visible="0"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit T.O."/><Button Code="Button_2" Enabled="1" Visible="1" Text="1 Nákladový kus"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:51] step 105
EXEC dbo.ZCD_PREDPRIJEM_NK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'NK66579',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   110,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK_PR_SEZN" ScreenType = "110" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;10&quot; color=&quot;black&quot; class=&quot;font10&quot;&gt;Vyber příjemku pro nákladový kus&lt;br&gt;&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;11&quot; color=&quot;red&quot; class=&quot;font11&quot;&gt;NK66579&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="doklad" AllowSendNotPresentValues="1"><Column Code="par_nazev" Text="Partner" Width="130"/><Column Code="par_doklad" Text="Doklad ext. IS" Width="90"/><Column Code="prij_datum" Text="Plán. datum příjmu" Width="90"/><Column Code="doklad" Text="Doklad" Width="90"/></ListView><Button Code="Button_1" Enabled="1" Visible="1" Text="Karanténa"/><Button Code="Button_2" Enabled="1" Visible="1" Text="Všechny doklady"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="1" Checked="1" Text="Položky dokladu"/></Menu></UIDefinition>

-- ResultSet[1] (1 rows): par_nazev, par_doklad, prij_datum, doklad
--   TA_PAR_60904641261LkHn | PRPWY / 04681        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000076     

-- [2026-04-14 10:53:51] step 106
EXEC dbo.ZCD_PREDPRIJEM_NK_PR_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 100,
    @text = N'10PR22600000076',
    @menuCode = N'OK',
    @button = N''
GO

-- ResultSet[0] (1 rows): 
--   70,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK_UM_CIL" ScreenType = "70" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;black&quot; class=&quot;font16&quot;&gt;Načti transportní obal a odlož na něj nákladový kus&lt;br&gt;&lt;br&gt;&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;div style=&quot;margin:0.2em;text-align:left;margin-left:10px;&quot;&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Nákladový kus:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font14&quot; style=&quot;color:red; font-size:14pt;&quot;&gt;&lt;b&gt; NK66579&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód transportního obalu"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Poškozeno"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="Hotovo"/><MenuItem Code="Button_Esc" Enabled="0" Checked="0" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:51] step 107
EXEC dbo.ZCD_PREDPRIJEM_NK_UM_CIL
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'TO66644',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   22,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK" ScreenType = "22" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti nákladový kus z transportního obalu&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:#E14848&quot;&gt;&lt;b&gt;TO66644&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;N.K. z vykládky:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 2&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Zbývá N.K. na T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód nákladového kusu"/><Label Code="Text_2" Enabled="0" Visible="0" Text="Kód (ext.) N.K."/><Label Code="Text_3" Enabled="0" Visible="0"/><Label Code="Text_4" Enabled="0" Visible="0"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit T.O."/><Button Code="Button_2" Enabled="0" Visible="0" Text="1 Nákladový kus"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:51] step 108
EXEC dbo.ZCD_PREDPRIJEM_NK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'NK03387',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   110,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK_PR_SEZN" ScreenType = "110" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;10&quot; color=&quot;black&quot; class=&quot;font10&quot;&gt;Vyber příjemku pro nákladový kus&lt;br&gt;&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;11&quot; color=&quot;red&quot; class=&quot;font11&quot;&gt;NK03387&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="doklad" AllowSendNotPresentValues="1"><Column Code="par_nazev" Text="Partner" Width="130"/><Column Code="par_doklad" Text="Doklad ext. IS" Width="90"/><Column Code="prij_datum" Text="Plán. datum příjmu" Width="90"/><Column Code="doklad" Text="Doklad" Width="90"/></ListView><Button Code="Button_1" Enabled="1" Visible="1" Text="Karanténa"/><Button Code="Button_2" Enabled="1" Visible="1" Text="Všechny doklady"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="1" Checked="1" Text="Položky dokladu"/></Menu></UIDefinition>

-- ResultSet[1] (1 rows): par_nazev, par_doklad, prij_datum, doklad
--   TA_PAR_60904641261LkHn | PRPWY / 04681        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000076     

-- [2026-04-14 10:53:51] step 109
EXEC dbo.ZCD_PREDPRIJEM_NK_PR_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 100,
    @text = N'10PR22600000076',
    @menuCode = N'OK',
    @button = N''
GO

-- ResultSet[0] (1 rows): 
--   70,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK_UM_CIL" ScreenType = "70" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;black&quot; class=&quot;font16&quot;&gt;Načti transportní obal a odlož na něj nákladový kus&lt;br&gt;&lt;br&gt;&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;div style=&quot;margin:0.2em;text-align:left;margin-left:10px;&quot;&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Nákladový kus:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font14&quot; style=&quot;color:red; font-size:14pt;&quot;&gt;&lt;b&gt; NK03387&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód transportního obalu"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Poškozeno"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="Hotovo"/><MenuItem Code="Button_Esc" Enabled="0" Checked="0" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:52] step 110
EXEC dbo.ZCD_PREDPRIJEM_NK_UM_CIL
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'TO66644',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   22,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK" ScreenType = "22" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti nákladový kus z transportního obalu&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:#E14848&quot;&gt;&lt;b&gt;TO66644&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;N.K. z vykládky:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 2&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 2&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Zbývá N.K. na T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt; 0&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód nákladového kusu"/><Label Code="Text_2" Enabled="0" Visible="0" Text="Kód (ext.) N.K."/><Label Code="Text_3" Enabled="0" Visible="0"/><Label Code="Text_4" Enabled="0" Visible="0"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit T.O."/><Button Code="Button_2" Enabled="0" Visible="0" Text="1 Nákladový kus"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:52] step 111
EXEC dbo.ZCD_PREDPRIJEM_NK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'',
    @button = N'BUTTON_1',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   70,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_TO_KONEC_UM" ScreenType = "70" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;black&quot; class=&quot;font16&quot;&gt;Načti umístění pro odložení transportního obalu&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;red&quot; class=&quot;font16&quot;&gt;TO66644&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;div style=&quot;margin:0.2em;text-align:left;margin-left:10px;&quot;&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;N.K. z vykládky:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:black; font-size:12pt;&quot;&gt;&lt;b&gt; 2&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Načtené N.K.:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:black; font-size:12pt;&quot;&gt;&lt;b&gt; 2&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Zbývá N.K. na T.O.:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:red; font-size:12pt;&quot;&gt;&lt;b&gt; 0&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Umístění"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Vratné obaly"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:52] step 112
EXEC dbo.ZCD_PREDPRIJEM_TO_KONEC_UM
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'PP.03',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   20,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_TO" ScreenType = "20" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti transportní obal&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód transportního obalu"/><Label Code="Text_2" Enabled="0" Visible="0" Text=""/><Label Code="Text_3" Enabled="0" Visible="0" Text=""/><Label Code="Text_4" Enabled="0" Visible="0" Text=""/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:52] step 113
EXEC dbo.ZCD_PREDPRIJEM_TO
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 20,
    @text1 = N'TO47909',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'OK',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   22,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK" ScreenType = "22" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti nákladový kus z transportního obalu&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:#E14848&quot;&gt;&lt;b&gt;TO47909&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;N.K. z vykládky:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 2&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 0&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Zbývá N.K. na T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt; 2&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód nákladového kusu"/><Label Code="Text_2" Enabled="0" Visible="0" Text="Kód (ext.) N.K."/><Label Code="Text_3" Enabled="0" Visible="0"/><Label Code="Text_4" Enabled="0" Visible="0"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit T.O."/><Button Code="Button_2" Enabled="1" Visible="1" Text="1 Nákladový kus"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:52] step 114
EXEC dbo.ZCD_PREDPRIJEM_NK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'NK29959',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   110,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK_PR_SEZN" ScreenType = "110" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;10&quot; color=&quot;black&quot; class=&quot;font10&quot;&gt;Vyber příjemku pro nákladový kus&lt;br&gt;&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;11&quot; color=&quot;red&quot; class=&quot;font11&quot;&gt;NK29959&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="doklad" AllowSendNotPresentValues="1"><Column Code="par_nazev" Text="Partner" Width="130"/><Column Code="par_doklad" Text="Doklad ext. IS" Width="90"/><Column Code="prij_datum" Text="Plán. datum příjmu" Width="90"/><Column Code="doklad" Text="Doklad" Width="90"/></ListView><Button Code="Button_1" Enabled="1" Visible="1" Text="Karanténa"/><Button Code="Button_2" Enabled="1" Visible="1" Text="Všechny doklady"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="1" Checked="1" Text="Položky dokladu"/></Menu></UIDefinition>

-- ResultSet[1] (1 rows): par_nazev, par_doklad, prij_datum, doklad
--   TA_PAR_60904641261LkHn | PRPWY / 04681        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000076     

-- [2026-04-14 10:53:52] step 115
EXEC dbo.ZCD_PREDPRIJEM_NK_PR_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 100,
    @text = N'10PR22600000076',
    @menuCode = N'OK',
    @button = N''
GO

-- ResultSet[0] (1 rows): 
--   70,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK_UM_CIL" ScreenType = "70" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;black&quot; class=&quot;font16&quot;&gt;Načti transportní obal a odlož na něj nákladový kus&lt;br&gt;&lt;br&gt;&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;div style=&quot;margin:0.2em;text-align:left;margin-left:10px;&quot;&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Nákladový kus:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font14&quot; style=&quot;color:red; font-size:14pt;&quot;&gt;&lt;b&gt; NK29959&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód transportního obalu"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Poškozeno"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="Hotovo"/><MenuItem Code="Button_Esc" Enabled="0" Checked="0" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:52] step 116
EXEC dbo.ZCD_PREDPRIJEM_NK_UM_CIL
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'TO47909',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   22,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK" ScreenType = "22" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti nákladový kus z transportního obalu&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:#E14848&quot;&gt;&lt;b&gt;TO47909&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;N.K. z vykládky:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 2&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Zbývá N.K. na T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód nákladového kusu"/><Label Code="Text_2" Enabled="0" Visible="0" Text="Kód (ext.) N.K."/><Label Code="Text_3" Enabled="0" Visible="0"/><Label Code="Text_4" Enabled="0" Visible="0"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit T.O."/><Button Code="Button_2" Enabled="0" Visible="0" Text="1 Nákladový kus"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:52] step 117
EXEC dbo.ZCD_PREDPRIJEM_NK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'NK40603',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   110,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK_PR_SEZN" ScreenType = "110" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;10&quot; color=&quot;black&quot; class=&quot;font10&quot;&gt;Vyber příjemku pro nákladový kus&lt;br&gt;&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;11&quot; color=&quot;red&quot; class=&quot;font11&quot;&gt;NK40603&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="doklad" AllowSendNotPresentValues="1"><Column Code="par_nazev" Text="Partner" Width="130"/><Column Code="par_doklad" Text="Doklad ext. IS" Width="90"/><Column Code="prij_datum" Text="Plán. datum příjmu" Width="90"/><Column Code="doklad" Text="Doklad" Width="90"/></ListView><Button Code="Button_1" Enabled="1" Visible="1" Text="Karanténa"/><Button Code="Button_2" Enabled="1" Visible="1" Text="Všechny doklady"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="1" Checked="1" Text="Položky dokladu"/></Menu></UIDefinition>

-- ResultSet[1] (1 rows): par_nazev, par_doklad, prij_datum, doklad
--   TA_PAR_60904641261LkHn | PRPWY / 04681        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000076     

-- [2026-04-14 10:53:52] step 118
EXEC dbo.ZCD_PREDPRIJEM_NK_PR_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 100,
    @text = N'10PR22600000076',
    @menuCode = N'OK',
    @button = N''
GO

-- ResultSet[0] (1 rows): 
--   70,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK_UM_CIL" ScreenType = "70" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;black&quot; class=&quot;font16&quot;&gt;Načti transportní obal a odlož na něj nákladový kus&lt;br&gt;&lt;br&gt;&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;div style=&quot;margin:0.2em;text-align:left;margin-left:10px;&quot;&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Nákladový kus:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font14&quot; style=&quot;color:red; font-size:14pt;&quot;&gt;&lt;b&gt; NK40603&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód transportního obalu"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Poškozeno"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="Hotovo"/><MenuItem Code="Button_Esc" Enabled="0" Checked="0" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:52] step 119
EXEC dbo.ZCD_PREDPRIJEM_NK_UM_CIL
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'TO47909',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   22,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK" ScreenType = "22" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti nákladový kus z transportního obalu&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:#E14848&quot;&gt;&lt;b&gt;TO47909&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;N.K. z vykládky:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 2&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 2&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Zbývá N.K. na T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt; 0&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód nákladového kusu"/><Label Code="Text_2" Enabled="0" Visible="0" Text="Kód (ext.) N.K."/><Label Code="Text_3" Enabled="0" Visible="0"/><Label Code="Text_4" Enabled="0" Visible="0"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit T.O."/><Button Code="Button_2" Enabled="0" Visible="0" Text="1 Nákladový kus"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:52] step 120
EXEC dbo.ZCD_PREDPRIJEM_NK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'',
    @button = N'BUTTON_1',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   70,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_TO_KONEC_UM" ScreenType = "70" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;black&quot; class=&quot;font16&quot;&gt;Načti umístění pro odložení transportního obalu&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;red&quot; class=&quot;font16&quot;&gt;TO47909&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;div style=&quot;margin:0.2em;text-align:left;margin-left:10px;&quot;&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;N.K. z vykládky:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:black; font-size:12pt;&quot;&gt;&lt;b&gt; 2&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Načtené N.K.:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:black; font-size:12pt;&quot;&gt;&lt;b&gt; 2&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Zbývá N.K. na T.O.:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:red; font-size:12pt;&quot;&gt;&lt;b&gt; 0&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Umístění"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Vratné obaly"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:52] step 121
EXEC dbo.ZCD_PREDPRIJEM_TO_KONEC_UM
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'PP.03',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   20,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_TO" ScreenType = "20" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti transportní obal&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód transportního obalu"/><Label Code="Text_2" Enabled="0" Visible="0" Text=""/><Label Code="Text_3" Enabled="0" Visible="0" Text=""/><Label Code="Text_4" Enabled="0" Visible="0" Text=""/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:52] step 122
EXEC dbo.ZCD_PREDPRIJEM_TO
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 20,
    @text1 = N'',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'ESC',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   60,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.YAT_MENU_SELECTED" ScreenType = "60" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" ForeColor="0,0,0" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;white&quot; class=&quot;font08&quot;&gt;Vyber činnost ze seznamu&lt;/font&gt;&lt;/p&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ViewType="LargeIcon" ImageColumnName="picture" ReturnValueColumnName="code"><Column Code="Label" Text="Název" Width="100" ConfirmEAN="0"/></ListView></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Odhlášení"/><MenuItem Code="Button_Ok" Enabled="0" Text="OK"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text="Párování mobilní tiskárny"/><MenuItem Code="Button_Cust_2" Enabled="0" Checked="0" Text="Moje výkony"/></Menu></UIDefinition>

-- ResultSet[1] (30 rows): Label, Code, picture
--   Kontrola nosičů na umístění | ZHD_OBAL_KONT | 
--   Vykládka na příjmu | ZB6_PR_VYKL | vykladka_na_prijmu
--   Předpříjem 2 | ZCD_PREDPRIJEM | predprijem
--   Příjem 10 | ZD2_PRIJEM | prijem
--   AutoStore | ZCB_AS_PORT | vychystavani_z_autostore
--   Kardex | ZBG_ZAKLADACE | univerzalni
--   Naskl./Preskl. - BS,NR | ZAI_PRESKL | zaskladneni_z_prijmu
--   Přeskladnění do RP | ZEM_PRESKL | univerzalni
--   Přeskladnění bez úkolu | YVC_PRESKL_BEZ_UK | preskladneni_volne
--   Přesun nosičů | ZB4_NOSIC_PRESUN | univerzalni
--   ... (20 more rows)

-- [2026-04-14 10:53:52] step 123
EXEC dbo.YAT_MENU_SELECTED
    @okno_typ = 100,
    @deviceID = N'100',
    @actionCode = N'ZCD_PREDPRIJEM',
    @menuCode = N'OK',
    @trace = 0
GO

-- ResultSet[0] (1 rows): 
--   20,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_TO" ScreenType = "20" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti transportní obal&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód transportního obalu"/><Label Code="Text_2" Enabled="0" Visible="0" Text=""/><Label Code="Text_3" Enabled="0" Visible="0" Text=""/><Label Code="Text_4" Enabled="0" Visible="0" Text=""/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:52] step 124
EXEC dbo.ZCD_PREDPRIJEM_TO
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 20,
    @text1 = N'TO18395',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'OK',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   22,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK" ScreenType = "22" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti nákladový kus z transportního obalu&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:#E14848&quot;&gt;&lt;b&gt;TO18395&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;N.K. z vykládky:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 0&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Zbývá N.K. na T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód nákladového kusu"/><Label Code="Text_2" Enabled="0" Visible="0" Text="Kód (ext.) N.K."/><Label Code="Text_3" Enabled="0" Visible="0"/><Label Code="Text_4" Enabled="0" Visible="0"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit T.O."/><Button Code="Button_2" Enabled="1" Visible="1" Text="1 Nákladový kus"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:52] step 125
EXEC dbo.ZCD_PREDPRIJEM_NK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'NK78071',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   110,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK_PR_SEZN" ScreenType = "110" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;10&quot; color=&quot;black&quot; class=&quot;font10&quot;&gt;Vyber příjemku pro nákladový kus&lt;br&gt;&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;11&quot; color=&quot;red&quot; class=&quot;font11&quot;&gt;NK78071&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="doklad" AllowSendNotPresentValues="1"><Column Code="par_nazev" Text="Partner" Width="130"/><Column Code="par_doklad" Text="Doklad ext. IS" Width="90"/><Column Code="prij_datum" Text="Plán. datum příjmu" Width="90"/><Column Code="doklad" Text="Doklad" Width="90"/></ListView><Button Code="Button_1" Enabled="1" Visible="1" Text="Karanténa"/><Button Code="Button_2" Enabled="1" Visible="1" Text="Všechny doklady"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="1" Checked="1" Text="Položky dokladu"/></Menu></UIDefinition>

-- ResultSet[1] (1 rows): par_nazev, par_doklad, prij_datum, doklad
--   TA_PAR_60904641261LkHn | PRJHU / 88021        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000077     

-- [2026-04-14 10:53:52] step 126
EXEC dbo.ZCD_PREDPRIJEM_NK_PR_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 100,
    @text = N'10PR22600000077',
    @menuCode = N'CUST1',
    @button = N''
GO

-- ResultSet[0] (1 rows): 
--   110,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK_PR_POL_SEZN" ScreenType = "110" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;10&quot; color=&quot;black&quot; class=&quot;font10&quot;&gt;Položky příjemky&lt;br&gt;&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;11&quot; color=&quot;red&quot; class=&quot;font11&quot;&gt;10PR22600000077     &lt;/font&gt;&lt;/p&gt;&lt;/b&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="doklad" AllowSendNotPresentValues="1"><Column Code="sort_kod_ext" Text="Kód (ext.)" Width="180"/><Column Code="sort_nazev" Text="Název" Width="130"/><Column Code="sort_nazev_zkr" Text="Zkr. název" Width="130"/><Column Code="sort_ean" Text="Čár. kód" Width="130"/><Column Code="mnozstvi" Text="Množství" Width="90"/></ListView><Button Code="Button_1" Enabled="0" Visible="0" Text=""/><Button Code="Button_2" Enabled="0" Visible="0" Text=""/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="0" Checked="0" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- ResultSet[1] (2 rows): sort_kod, sort_kod_ext, sort_nazev, sort_nazev_zkr, sort_ean, sort_ean_all, mnozstvi
--   00480654 | TA_SORT_KOD_46246 | TA_SORT_4624679321nFgQ | TA_SORT_4624679321nF | 4624679321(kg) | 4624679321 (kg) | 0 kg
--   00480651 | TA_SORT_KOD_64937 | TA_SORT_6493763481nxxy | TA_SORT_6493763481nx | 6493763481(ks) | 6493763481 (ks) | 0 ks

-- [2026-04-14 10:53:52] step 127
EXEC dbo.ZCD_PREDPRIJEM_NK_PR_POL_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 100,
    @text = N'',
    @menuCode = N'ESC',
    @button = N''
GO

-- ResultSet[0] (1 rows): 
--   110,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK_PR_SEZN" ScreenType = "110" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;10&quot; color=&quot;black&quot; class=&quot;font10&quot;&gt;Vyber příjemku pro nákladový kus&lt;br&gt;&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;11&quot; color=&quot;red&quot; class=&quot;font11&quot;&gt;NK78071&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="doklad" AllowSendNotPresentValues="1"><Column Code="par_nazev" Text="Partner" Width="130"/><Column Code="par_doklad" Text="Doklad ext. IS" Width="90"/><Column Code="prij_datum" Text="Plán. datum příjmu" Width="90"/><Column Code="doklad" Text="Doklad" Width="90"/></ListView><Button Code="Button_1" Enabled="1" Visible="1" Text="Karanténa"/><Button Code="Button_2" Enabled="1" Visible="1" Text="Všechny doklady"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="1" Checked="1" Text="Položky dokladu"/></Menu></UIDefinition>

-- ResultSet[1] (1 rows): par_nazev, par_doklad, prij_datum, doklad
--   TA_PAR_60904641261LkHn | PRJHU / 88021        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000077     

-- [2026-04-14 10:53:53] step 128
EXEC dbo.ZCD_PREDPRIJEM_NK_PR_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 100,
    @text = N'10PR22600000077',
    @menuCode = N'CUST1',
    @button = N''
GO

-- ResultSet[0] (1 rows): 
--   110,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK_PR_POL_SEZN" ScreenType = "110" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;10&quot; color=&quot;black&quot; class=&quot;font10&quot;&gt;Položky příjemky&lt;br&gt;&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;11&quot; color=&quot;red&quot; class=&quot;font11&quot;&gt;10PR22600000077     &lt;/font&gt;&lt;/p&gt;&lt;/b&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="doklad" AllowSendNotPresentValues="1"><Column Code="sort_kod_ext" Text="Kód (ext.)" Width="180"/><Column Code="sort_nazev" Text="Název" Width="130"/><Column Code="sort_nazev_zkr" Text="Zkr. název" Width="130"/><Column Code="sort_ean" Text="Čár. kód" Width="130"/><Column Code="mnozstvi" Text="Množství" Width="90"/></ListView><Button Code="Button_1" Enabled="0" Visible="0" Text=""/><Button Code="Button_2" Enabled="0" Visible="0" Text=""/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="0" Checked="0" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- ResultSet[1] (2 rows): sort_kod, sort_kod_ext, sort_nazev, sort_nazev_zkr, sort_ean, sort_ean_all, mnozstvi
--   00480654 | TA_SORT_KOD_46246 | TA_SORT_4624679321nFgQ | TA_SORT_4624679321nF | 4624679321(kg) | 4624679321 (kg) | 0 kg
--   00480651 | TA_SORT_KOD_64937 | TA_SORT_6493763481nxxy | TA_SORT_6493763481nx | 6493763481(ks) | 6493763481 (ks) | 0 ks

-- [2026-04-14 10:53:53] step 129
EXEC dbo.ZCD_PREDPRIJEM_NK_PR_POL_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 100,
    @text = N'',
    @menuCode = N'ESC',
    @button = N''
GO

-- ResultSet[0] (1 rows): 
--   110,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK_PR_SEZN" ScreenType = "110" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;10&quot; color=&quot;black&quot; class=&quot;font10&quot;&gt;Vyber příjemku pro nákladový kus&lt;br&gt;&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;11&quot; color=&quot;red&quot; class=&quot;font11&quot;&gt;NK78071&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="doklad" AllowSendNotPresentValues="1"><Column Code="par_nazev" Text="Partner" Width="130"/><Column Code="par_doklad" Text="Doklad ext. IS" Width="90"/><Column Code="prij_datum" Text="Plán. datum příjmu" Width="90"/><Column Code="doklad" Text="Doklad" Width="90"/></ListView><Button Code="Button_1" Enabled="1" Visible="1" Text="Karanténa"/><Button Code="Button_2" Enabled="1" Visible="1" Text="Všechny doklady"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="1" Checked="1" Text="Položky dokladu"/></Menu></UIDefinition>

-- ResultSet[1] (1 rows): par_nazev, par_doklad, prij_datum, doklad
--   TA_PAR_60904641261LkHn | PRJHU / 88021        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000077     

-- [2026-04-14 10:53:53] step 130
EXEC dbo.ZCD_PREDPRIJEM_NK_PR_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 100,
    @text = N'10PR22600000077',
    @menuCode = N'OK',
    @button = N''
GO

-- ResultSet[0] (1 rows): 
--   70,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK_UM_CIL" ScreenType = "70" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;black&quot; class=&quot;font16&quot;&gt;Načti transportní obal a odlož na něj nákladový kus&lt;br&gt;&lt;br&gt;&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;div style=&quot;margin:0.2em;text-align:left;margin-left:10px;&quot;&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Nákladový kus:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font14&quot; style=&quot;color:red; font-size:14pt;&quot;&gt;&lt;b&gt; NK78071&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód transportního obalu"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Poškozeno"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="Hotovo"/><MenuItem Code="Button_Esc" Enabled="0" Checked="0" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:53] step 131
EXEC dbo.ZCD_PREDPRIJEM_NK_UM_CIL
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'TO18395',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   22,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK" ScreenType = "22" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti nákladový kus z transportního obalu&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:#E14848&quot;&gt;&lt;b&gt;TO18395&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;N.K. z vykládky:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Zbývá N.K. na T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt; 0&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód nákladového kusu"/><Label Code="Text_2" Enabled="0" Visible="0" Text="Kód (ext.) N.K."/><Label Code="Text_3" Enabled="0" Visible="0"/><Label Code="Text_4" Enabled="0" Visible="0"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit T.O."/><Button Code="Button_2" Enabled="0" Visible="0" Text="1 Nákladový kus"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:53] step 132
EXEC dbo.ZCD_PREDPRIJEM_NK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'',
    @button = N'BUTTON_1',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   70,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_TO_KONEC_UM" ScreenType = "70" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;black&quot; class=&quot;font16&quot;&gt;Načti umístění pro odložení transportního obalu&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;red&quot; class=&quot;font16&quot;&gt;TO18395&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;div style=&quot;margin:0.2em;text-align:left;margin-left:10px;&quot;&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;N.K. z vykládky:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:black; font-size:12pt;&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Načtené N.K.:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:black; font-size:12pt;&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Zbývá N.K. na T.O.:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:red; font-size:12pt;&quot;&gt;&lt;b&gt; 0&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Umístění"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Vratné obaly"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:53] step 133
EXEC dbo.ZCD_PREDPRIJEM_TO_KONEC_UM
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'PP.04',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   20,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_TO" ScreenType = "20" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti transportní obal&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód transportního obalu"/><Label Code="Text_2" Enabled="0" Visible="0" Text=""/><Label Code="Text_3" Enabled="0" Visible="0" Text=""/><Label Code="Text_4" Enabled="0" Visible="0" Text=""/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:53] step 134
EXEC dbo.ZCD_PREDPRIJEM_TO
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 20,
    @text1 = N'',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'ESC',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   60,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.YAT_MENU_SELECTED" ScreenType = "60" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" ForeColor="0,0,0" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;white&quot; class=&quot;font08&quot;&gt;Vyber činnost ze seznamu&lt;/font&gt;&lt;/p&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ViewType="LargeIcon" ImageColumnName="picture" ReturnValueColumnName="code"><Column Code="Label" Text="Název" Width="100" ConfirmEAN="0"/></ListView></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Odhlášení"/><MenuItem Code="Button_Ok" Enabled="0" Text="OK"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text="Párování mobilní tiskárny"/><MenuItem Code="Button_Cust_2" Enabled="0" Checked="0" Text="Moje výkony"/></Menu></UIDefinition>

-- ResultSet[1] (30 rows): Label, Code, picture
--   Kontrola nosičů na umístění | ZHD_OBAL_KONT | 
--   Vykládka na příjmu | ZB6_PR_VYKL | vykladka_na_prijmu
--   Předpříjem 2 | ZCD_PREDPRIJEM | predprijem
--   Příjem 10 | ZD2_PRIJEM | prijem
--   AutoStore | ZCB_AS_PORT | vychystavani_z_autostore
--   Kardex | ZBG_ZAKLADACE | univerzalni
--   Naskl./Preskl. - BS,NR | ZAI_PRESKL | zaskladneni_z_prijmu
--   Přeskladnění do RP | ZEM_PRESKL | univerzalni
--   Přeskladnění bez úkolu | YVC_PRESKL_BEZ_UK | preskladneni_volne
--   Přesun nosičů | ZB4_NOSIC_PRESUN | univerzalni
--   ... (20 more rows)

-- [2026-04-14 10:53:53] step 135
EXEC dbo.YAT_MENU_SELECTED
    @okno_typ = 100,
    @deviceID = N'100',
    @actionCode = N'ZCD_PREDPRIJEM',
    @menuCode = N'OK',
    @trace = 0
GO

-- ResultSet[0] (1 rows): 
--   20,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_TO" ScreenType = "20" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti transportní obal&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód transportního obalu"/><Label Code="Text_2" Enabled="0" Visible="0" Text=""/><Label Code="Text_3" Enabled="0" Visible="0" Text=""/><Label Code="Text_4" Enabled="0" Visible="0" Text=""/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:53] step 136
EXEC dbo.ZCD_PREDPRIJEM_TO
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 20,
    @text1 = N'TO00486',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'OK',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   22,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK" ScreenType = "22" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti nákladový kus z transportního obalu&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:#E14848&quot;&gt;&lt;b&gt;TO00486&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;N.K. z vykládky:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 0&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Zbývá N.K. na T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód nákladového kusu"/><Label Code="Text_2" Enabled="0" Visible="0" Text="Kód (ext.) N.K."/><Label Code="Text_3" Enabled="0" Visible="0"/><Label Code="Text_4" Enabled="0" Visible="0"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit T.O."/><Button Code="Button_2" Enabled="1" Visible="1" Text="1 Nákladový kus"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:53] step 137
EXEC dbo.ZCD_PREDPRIJEM_NK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'',
    @button = N'BUTTON_1',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   70,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_TO_KONEC_UM" ScreenType = "70" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;black&quot; class=&quot;font16&quot;&gt;Načti umístění pro odložení transportního obalu&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;red&quot; class=&quot;font16&quot;&gt;TO00486&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;div style=&quot;margin:0.2em;text-align:left;margin-left:10px;&quot;&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;N.K. z vykládky:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:black; font-size:12pt;&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Načtené N.K.:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:black; font-size:12pt;&quot;&gt;&lt;b&gt; 0&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Zbývá N.K. na T.O.:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:red; font-size:12pt;&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Umístění"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Vratné obaly"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:53] step 138
EXEC dbo.ZCD_PREDPRIJEM_TO_KONEC_UM
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'',
    @menuCode = N'ESC',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   22,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK" ScreenType = "22" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti nákladový kus z transportního obalu&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:#E14848&quot;&gt;&lt;b&gt;TO00486&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;N.K. z vykládky:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 0&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Zbývá N.K. na T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód nákladového kusu"/><Label Code="Text_2" Enabled="0" Visible="0" Text="Kód (ext.) N.K."/><Label Code="Text_3" Enabled="0" Visible="0"/><Label Code="Text_4" Enabled="0" Visible="0"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit T.O."/><Button Code="Button_2" Enabled="1" Visible="1" Text="1 Nákladový kus"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:53] step 139
EXEC dbo.ZCD_PREDPRIJEM_NK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'OK',
    @button = N'BUTTON_2',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   110,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK_PR_SEZN" ScreenType = "110" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;10&quot; color=&quot;black&quot; class=&quot;font10&quot;&gt;Vyber příjemku pro nákladový kus&lt;br&gt;&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;11&quot; color=&quot;red&quot; class=&quot;font11&quot;&gt;TO00486&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="doklad" AllowSendNotPresentValues="1"><Column Code="par_nazev" Text="Partner" Width="130"/><Column Code="par_doklad" Text="Doklad ext. IS" Width="90"/><Column Code="prij_datum" Text="Plán. datum příjmu" Width="90"/><Column Code="doklad" Text="Doklad" Width="90"/></ListView><Button Code="Button_1" Enabled="1" Visible="1" Text="Karanténa"/><Button Code="Button_2" Enabled="1" Visible="1" Text="Všechny doklady"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="1" Checked="1" Text="Položky dokladu"/></Menu></UIDefinition>

-- ResultSet[1] (1 rows): par_nazev, par_doklad, prij_datum, doklad
--   TA_PAR_60904641261LkHn | PREOX / 25129        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000073     

-- [2026-04-14 10:53:53] step 140
EXEC dbo.ZCD_PREDPRIJEM_NK_PR_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 100,
    @text = N'',
    @menuCode = N'',
    @button = N'BUTTON_2'
GO

-- ResultSet[0] (1 rows): 
--   110,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK_PR_SEZN" ScreenType = "110" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;10&quot; color=&quot;black&quot; class=&quot;font10&quot;&gt;Vyber příjemku pro nákladový kus&lt;br&gt;&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;11&quot; color=&quot;red&quot; class=&quot;font11&quot;&gt;TO00486&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="doklad" AllowSendNotPresentValues="1"><Column Code="par_nazev" Text="Partner" Width="130"/><Column Code="par_doklad" Text="Doklad ext. IS" Width="90"/><Column Code="prij_datum" Text="Plán. datum příjmu" Width="90"/><Column Code="doklad" Text="Doklad" Width="90"/></ListView><Button Code="Button_1" Enabled="1" Visible="1" Text="Karanténa"/><Button Code="Button_2" Enabled="1" Visible="1" Text="Doklady avíza"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="1" Checked="1" Text="Položky dokladu"/></Menu></UIDefinition>

-- ResultSet[1] (50 rows): par_nazev, par_doklad, prij_datum, doklad
--   TA_PAR_60904641261LkHn | PRKBQ / 44999        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000078     
--   TA_PAR_60904641261LkHn | PRJHU / 88021        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000077     
--   TA_PAR_60904641261LkHn | PRPWY / 04681        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000076     
--   TA_PAR_60904641261LkHn | PRZBR / 83208        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000075     
--   TA_PAR_60904641261LkHn | PRYJW / 20227        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000074     
--   TA_PAR_60904641261LkHn | PREOX / 25129        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000073     
--   TA_PAR_20299986240Lbbs | PREWV / 91450        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000072     
--   TA_PAR_20299986240Lbbs | PRUYI / 60413        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000071     
--   TA_PAR_20299986240Lbbs | PRNJJ / 36165        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000070     
--   TA_PAR_20299986240Lbbs | PRHYF / 63830        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000069     
--   ... (40 more rows)

-- [2026-04-14 10:53:53] step 141
EXEC dbo.ZCD_PREDPRIJEM_NK_PR_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 100,
    @text = N'',
    @menuCode = N'',
    @button = N'BUTTON_2'
GO

-- ResultSet[0] (1 rows): 
--   110,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK_PR_SEZN" ScreenType = "110" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;10&quot; color=&quot;black&quot; class=&quot;font10&quot;&gt;Vyber příjemku pro nákladový kus&lt;br&gt;&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;11&quot; color=&quot;red&quot; class=&quot;font11&quot;&gt;TO00486&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="doklad" AllowSendNotPresentValues="1"><Column Code="par_nazev" Text="Partner" Width="130"/><Column Code="par_doklad" Text="Doklad ext. IS" Width="90"/><Column Code="prij_datum" Text="Plán. datum příjmu" Width="90"/><Column Code="doklad" Text="Doklad" Width="90"/></ListView><Button Code="Button_1" Enabled="1" Visible="1" Text="Karanténa"/><Button Code="Button_2" Enabled="1" Visible="1" Text="Všechny doklady"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="1" Checked="1" Text="Položky dokladu"/></Menu></UIDefinition>

-- ResultSet[1] (1 rows): par_nazev, par_doklad, prij_datum, doklad
--   TA_PAR_60904641261LkHn | PREOX / 25129        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000073     

-- [2026-04-14 10:53:53] step 142
EXEC dbo.ZCD_PREDPRIJEM_NK_PR_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 100,
    @text = N'10PR22600000073',
    @menuCode = N'OK',
    @button = N''
GO

-- ResultSet[0] (1 rows): 
--   70,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_TO_KONEC_UM" ScreenType = "70" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;black&quot; class=&quot;font16&quot;&gt;Načti umístění pro odložení transportního obalu&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;red&quot; class=&quot;font16&quot;&gt;TO00486&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;div style=&quot;margin:0.2em;text-align:left;margin-left:10px;&quot;&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;N.K. z vykládky:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:black; font-size:12pt;&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Načtené N.K.:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:black; font-size:12pt;&quot;&gt;&lt;b&gt; 0&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Zbývá N.K. na T.O.:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:red; font-size:12pt;&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Umístění"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Vratné obaly"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:53] step 143
EXEC dbo.ZCD_PREDPRIJEM_TO_KONEC_UM
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'',
    @menuCode = N'ESC',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   22,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK" ScreenType = "22" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti nákladový kus z transportního obalu&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:#E14848&quot;&gt;&lt;b&gt;TO00486&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;N.K. z vykládky:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 0&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Zbývá N.K. na T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód nákladového kusu"/><Label Code="Text_2" Enabled="0" Visible="0" Text="Kód (ext.) N.K."/><Label Code="Text_3" Enabled="0" Visible="0"/><Label Code="Text_4" Enabled="0" Visible="0"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit T.O."/><Button Code="Button_2" Enabled="1" Visible="1" Text="1 Nákladový kus"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:53] step 144
EXEC dbo.ZCD_PREDPRIJEM_NK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'OK',
    @button = N'BUTTON_2',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   110,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK_PR_SEZN" ScreenType = "110" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;10&quot; color=&quot;black&quot; class=&quot;font10&quot;&gt;Vyber příjemku pro nákladový kus&lt;br&gt;&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;11&quot; color=&quot;red&quot; class=&quot;font11&quot;&gt;TO00486&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="doklad" AllowSendNotPresentValues="1"><Column Code="par_nazev" Text="Partner" Width="130"/><Column Code="par_doklad" Text="Doklad ext. IS" Width="90"/><Column Code="prij_datum" Text="Plán. datum příjmu" Width="90"/><Column Code="doklad" Text="Doklad" Width="90"/></ListView><Button Code="Button_1" Enabled="1" Visible="1" Text="Karanténa"/><Button Code="Button_2" Enabled="1" Visible="1" Text="Všechny doklady"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="1" Checked="1" Text="Položky dokladu"/></Menu></UIDefinition>

-- ResultSet[1] (1 rows): par_nazev, par_doklad, prij_datum, doklad
--   TA_PAR_60904641261LkHn | PREOX / 25129        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000073     

-- [2026-04-14 10:53:53] step 145
EXEC dbo.ZCD_PREDPRIJEM_NK_PR_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 100,
    @text = N'',
    @menuCode = N'',
    @button = N'BUTTON_1'
GO

-- ResultSet[0] (1 rows): 
--   10,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK_UM_KARANTENA" ScreenType = "10" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti umístění&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;10&quot; color=&quot;gray&quot; class=&quot;font10&quot;&gt;Odlož nákladový kus na umístění typu&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;14&quot; color=&quot;red&quot; class=&quot;font14&quot;&gt;Karanténa&lt;br&gt;&lt;br&gt;&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;div style=&quot;margin:0.2em;text-align:left;margin-left:10px;&quot;&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Nákladový kus:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:red; font-size:12pt;&quot;&gt;&lt;b&gt; TO00486&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód umístění" TextAlign="TopCenter"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:53] step 146
EXEC dbo.ZCD_PREDPRIJEM_NK_UM_KARANTENA
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'KARANTENA',
    @menuCode = N'OK',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   22,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK" ScreenType = "22" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti nákladový kus z transportního obalu&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:#E14848&quot;&gt;&lt;b&gt;TO00486&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;N.K. z vykládky:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Zbývá N.K. na T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt; 0&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód nákladového kusu"/><Label Code="Text_2" Enabled="0" Visible="0" Text="Kód (ext.) N.K."/><Label Code="Text_3" Enabled="0" Visible="0"/><Label Code="Text_4" Enabled="0" Visible="0"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit T.O."/><Button Code="Button_2" Enabled="0" Visible="0" Text="1 Nákladový kus"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:53] step 147
EXEC dbo.ZCD_PREDPRIJEM_NK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'',
    @button = N'BUTTON_1',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   70,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_TO_KONEC_UM" ScreenType = "70" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;black&quot; class=&quot;font16&quot;&gt;Načti umístění pro odložení transportního obalu&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;red&quot; class=&quot;font16&quot;&gt;TO00486&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;div style=&quot;margin:0.2em;text-align:left;margin-left:10px;&quot;&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;N.K. z vykládky:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:black; font-size:12pt;&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Načtené N.K.:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:black; font-size:12pt;&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Zbývá N.K. na T.O.:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:red; font-size:12pt;&quot;&gt;&lt;b&gt; 0&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Umístění"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Vratné obaly"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:53] step 148
EXEC dbo.ZCD_PREDPRIJEM_TO_KONEC_UM
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'PP.05',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   20,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_TO" ScreenType = "20" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti transportní obal&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód transportního obalu"/><Label Code="Text_2" Enabled="0" Visible="0" Text=""/><Label Code="Text_3" Enabled="0" Visible="0" Text=""/><Label Code="Text_4" Enabled="0" Visible="0" Text=""/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:54] step 149
EXEC dbo.ZCD_PREDPRIJEM_TO
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 20,
    @text1 = N'',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'ESC',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   60,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.YAT_MENU_SELECTED" ScreenType = "60" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" ForeColor="0,0,0" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;white&quot; class=&quot;font08&quot;&gt;Vyber činnost ze seznamu&lt;/font&gt;&lt;/p&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ViewType="LargeIcon" ImageColumnName="picture" ReturnValueColumnName="code"><Column Code="Label" Text="Název" Width="100" ConfirmEAN="0"/></ListView></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Odhlášení"/><MenuItem Code="Button_Ok" Enabled="0" Text="OK"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text="Párování mobilní tiskárny"/><MenuItem Code="Button_Cust_2" Enabled="0" Checked="0" Text="Moje výkony"/></Menu></UIDefinition>

-- ResultSet[1] (30 rows): Label, Code, picture
--   Kontrola nosičů na umístění | ZHD_OBAL_KONT | 
--   Vykládka na příjmu | ZB6_PR_VYKL | vykladka_na_prijmu
--   Předpříjem 2 | ZCD_PREDPRIJEM | predprijem
--   Příjem 10 | ZD2_PRIJEM | prijem
--   AutoStore | ZCB_AS_PORT | vychystavani_z_autostore
--   Kardex | ZBG_ZAKLADACE | univerzalni
--   Naskl./Preskl. - BS,NR | ZAI_PRESKL | zaskladneni_z_prijmu
--   Přeskladnění do RP | ZEM_PRESKL | univerzalni
--   Přeskladnění bez úkolu | YVC_PRESKL_BEZ_UK | preskladneni_volne
--   Přesun nosičů | ZB4_NOSIC_PRESUN | univerzalni
--   ... (20 more rows)

-- [2026-04-14 10:53:54] step 150
EXEC dbo.YAT_MENU_SELECTED
    @okno_typ = 100,
    @deviceID = N'100',
    @actionCode = N'ZCD_PREDPRIJEM',
    @menuCode = N'OK',
    @trace = 0
GO

-- ResultSet[0] (1 rows): 
--   20,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_TO" ScreenType = "20" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti transportní obal&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód transportního obalu"/><Label Code="Text_2" Enabled="0" Visible="0" Text=""/><Label Code="Text_3" Enabled="0" Visible="0" Text=""/><Label Code="Text_4" Enabled="0" Visible="0" Text=""/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:54] step 151
EXEC dbo.ZCD_PREDPRIJEM_TO
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 20,
    @text1 = N'TO75778',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'OK',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   22,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK" ScreenType = "22" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti nákladový kus z transportního obalu&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:#E14848&quot;&gt;&lt;b&gt;TO75778&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;N.K. z vykládky:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 2&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 0&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Zbývá N.K. na T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt; 2&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód nákladového kusu"/><Label Code="Text_2" Enabled="0" Visible="0" Text="Kód (ext.) N.K."/><Label Code="Text_3" Enabled="0" Visible="0"/><Label Code="Text_4" Enabled="0" Visible="0"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit T.O."/><Button Code="Button_2" Enabled="1" Visible="1" Text="1 Nákladový kus"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:54] step 152
EXEC dbo.ZCD_PREDPRIJEM_NK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'NK69073',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   110,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK_PR_SEZN" ScreenType = "110" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;10&quot; color=&quot;black&quot; class=&quot;font10&quot;&gt;Vyber příjemku pro nákladový kus&lt;br&gt;&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;11&quot; color=&quot;red&quot; class=&quot;font11&quot;&gt;NK69073&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="doklad" AllowSendNotPresentValues="1"><Column Code="par_nazev" Text="Partner" Width="130"/><Column Code="par_doklad" Text="Doklad ext. IS" Width="90"/><Column Code="prij_datum" Text="Plán. datum příjmu" Width="90"/><Column Code="doklad" Text="Doklad" Width="90"/></ListView><Button Code="Button_1" Enabled="1" Visible="1" Text="Karanténa"/><Button Code="Button_2" Enabled="1" Visible="1" Text="Všechny doklady"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="1" Checked="1" Text="Položky dokladu"/></Menu></UIDefinition>

-- ResultSet[1] (1 rows): par_nazev, par_doklad, prij_datum, doklad
--   TA_PAR_60904641261LkHn | PRKBQ / 44999        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000078     

-- [2026-04-14 10:53:54] step 153
EXEC dbo.ZCD_PREDPRIJEM_NK_PR_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 100,
    @text = N'',
    @menuCode = N'',
    @button = N'BUTTON_2'
GO

-- ResultSet[0] (1 rows): 
--   110,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK_PR_SEZN" ScreenType = "110" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;10&quot; color=&quot;black&quot; class=&quot;font10&quot;&gt;Vyber příjemku pro nákladový kus&lt;br&gt;&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;11&quot; color=&quot;red&quot; class=&quot;font11&quot;&gt;NK69073&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="doklad" AllowSendNotPresentValues="1"><Column Code="par_nazev" Text="Partner" Width="130"/><Column Code="par_doklad" Text="Doklad ext. IS" Width="90"/><Column Code="prij_datum" Text="Plán. datum příjmu" Width="90"/><Column Code="doklad" Text="Doklad" Width="90"/></ListView><Button Code="Button_1" Enabled="1" Visible="1" Text="Karanténa"/><Button Code="Button_2" Enabled="1" Visible="1" Text="Doklady avíza"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="1" Checked="1" Text="Položky dokladu"/></Menu></UIDefinition>

-- ResultSet[1] (50 rows): par_nazev, par_doklad, prij_datum, doklad
--   TA_PAR_60904641261LkHn | PRKBQ / 44999        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000078     
--   TA_PAR_60904641261LkHn | PRJHU / 88021        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000077     
--   TA_PAR_60904641261LkHn | PRPWY / 04681        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000076     
--   TA_PAR_60904641261LkHn | PRZBR / 83208        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000075     
--   TA_PAR_60904641261LkHn | PRYJW / 20227        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000074     
--   TA_PAR_60904641261LkHn | PREOX / 25129        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000073     
--   TA_PAR_20299986240Lbbs | PREWV / 91450        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000072     
--   TA_PAR_20299986240Lbbs | PRUYI / 60413        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000071     
--   TA_PAR_20299986240Lbbs | PRNJJ / 36165        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000070     
--   TA_PAR_20299986240Lbbs | PRHYF / 63830        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000069     
--   ... (40 more rows)

-- [2026-04-14 10:53:54] step 154
EXEC dbo.ZCD_PREDPRIJEM_NK_PR_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 100,
    @text = N'10PR22600000078',
    @menuCode = N'OK',
    @button = N''
GO

-- ResultSet[0] (1 rows): 
--   70,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK_UM_CIL" ScreenType = "70" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;black&quot; class=&quot;font16&quot;&gt;Načti transportní obal a odlož na něj nákladový kus&lt;br&gt;&lt;br&gt;&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;div style=&quot;margin:0.2em;text-align:left;margin-left:10px;&quot;&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Nákladový kus:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font14&quot; style=&quot;color:red; font-size:14pt;&quot;&gt;&lt;b&gt; NK69073&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód transportního obalu"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Poškozeno"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="Hotovo"/><MenuItem Code="Button_Esc" Enabled="0" Checked="0" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:54] step 155
EXEC dbo.ZCD_PREDPRIJEM_NK_UM_CIL
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'TO75778',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   22,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK" ScreenType = "22" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti nákladový kus z transportního obalu&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:#E14848&quot;&gt;&lt;b&gt;TO75778&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;N.K. z vykládky:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 2&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Zbývá N.K. na T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód nákladového kusu"/><Label Code="Text_2" Enabled="0" Visible="0" Text="Kód (ext.) N.K."/><Label Code="Text_3" Enabled="0" Visible="0"/><Label Code="Text_4" Enabled="0" Visible="0"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit T.O."/><Button Code="Button_2" Enabled="0" Visible="0" Text="1 Nákladový kus"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:54] step 156
EXEC dbo.ZCD_PREDPRIJEM_NK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'',
    @button = N'BUTTON_1',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   70,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_TO_KONEC_UM" ScreenType = "70" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;black&quot; class=&quot;font16&quot;&gt;Načti umístění pro odložení transportního obalu&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;red&quot; class=&quot;font16&quot;&gt;TO75778&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;div style=&quot;margin:0.2em;text-align:left;margin-left:10px;&quot;&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;N.K. z vykládky:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:black; font-size:12pt;&quot;&gt;&lt;b&gt; 2&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Načtené N.K.:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:black; font-size:12pt;&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Zbývá N.K. na T.O.:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:red; font-size:12pt;&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Umístění"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Vratné obaly"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:54] step 157
EXEC dbo.ZCD_PREDPRIJEM_TO_KONEC_UM
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'',
    @menuCode = N'ESC',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   22,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK" ScreenType = "22" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti nákladový kus z transportního obalu&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:#E14848&quot;&gt;&lt;b&gt;TO75778&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;N.K. z vykládky:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 2&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Zbývá N.K. na T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód nákladového kusu"/><Label Code="Text_2" Enabled="0" Visible="0" Text="Kód (ext.) N.K."/><Label Code="Text_3" Enabled="0" Visible="0"/><Label Code="Text_4" Enabled="0" Visible="0"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit T.O."/><Button Code="Button_2" Enabled="0" Visible="0" Text="1 Nákladový kus"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:54] step 158
EXEC dbo.ZCD_PREDPRIJEM_NK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'NK50009',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   110,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK_PR_SEZN" ScreenType = "110" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;10&quot; color=&quot;black&quot; class=&quot;font10&quot;&gt;Vyber příjemku pro nákladový kus&lt;br&gt;&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;11&quot; color=&quot;red&quot; class=&quot;font11&quot;&gt;NK50009&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="doklad" AllowSendNotPresentValues="1"><Column Code="par_nazev" Text="Partner" Width="130"/><Column Code="par_doklad" Text="Doklad ext. IS" Width="90"/><Column Code="prij_datum" Text="Plán. datum příjmu" Width="90"/><Column Code="doklad" Text="Doklad" Width="90"/></ListView><Button Code="Button_1" Enabled="1" Visible="1" Text="Karanténa"/><Button Code="Button_2" Enabled="1" Visible="1" Text="Všechny doklady"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="1" Checked="1" Text="Položky dokladu"/></Menu></UIDefinition>

-- ResultSet[1] (1 rows): par_nazev, par_doklad, prij_datum, doklad
--   TA_PAR_60904641261LkHn | PRKBQ / 44999        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000078     

-- [2026-04-14 10:53:54] step 159
EXEC dbo.ZCD_PREDPRIJEM_NK_PR_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 100,
    @text = N'10PR22600000078',
    @menuCode = N'OK',
    @button = N''
GO

-- ResultSet[0] (1 rows): 
--   70,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK_UM_CIL" ScreenType = "70" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;black&quot; class=&quot;font16&quot;&gt;Načti transportní obal a odlož na něj nákladový kus&lt;br&gt;&lt;br&gt;&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;div style=&quot;margin:0.2em;text-align:left;margin-left:10px;&quot;&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Nákladový kus:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font14&quot; style=&quot;color:red; font-size:14pt;&quot;&gt;&lt;b&gt; NK50009&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód transportního obalu"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Poškozeno"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="Hotovo"/><MenuItem Code="Button_Esc" Enabled="0" Checked="0" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:54] step 160
EXEC dbo.ZCD_PREDPRIJEM_NK_UM_CIL
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'TO54153',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   22,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK" ScreenType = "22" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti nákladový kus z transportního obalu&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:#E14848&quot;&gt;&lt;b&gt;TO75778&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;N.K. z vykládky:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 2&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Zbývá N.K. na T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt; 0&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód nákladového kusu"/><Label Code="Text_2" Enabled="0" Visible="0" Text="Kód (ext.) N.K."/><Label Code="Text_3" Enabled="0" Visible="0"/><Label Code="Text_4" Enabled="0" Visible="0"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit T.O."/><Button Code="Button_2" Enabled="0" Visible="0" Text="1 Nákladový kus"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:54] step 161
EXEC dbo.ZCD_PREDPRIJEM_NK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'',
    @button = N'BUTTON_1',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   70,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_TO_KONEC_UM" ScreenType = "70" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;black&quot; class=&quot;font16&quot;&gt;Načti umístění pro odložení transportního obalu&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;red&quot; class=&quot;font16&quot;&gt;TO75778&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;div style=&quot;margin:0.2em;text-align:left;margin-left:10px;&quot;&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;N.K. z vykládky:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:black; font-size:12pt;&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Načtené N.K.:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:black; font-size:12pt;&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Zbývá N.K. na T.O.:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:red; font-size:12pt;&quot;&gt;&lt;b&gt; 0&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Umístění"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Vratné obaly"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:54] step 162
EXEC dbo.ZCD_PREDPRIJEM_TO_KONEC_UM
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'PP.08',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   70,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_TO_KONEC_UM" ScreenType = "70" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;black&quot; class=&quot;font16&quot;&gt;Načti umístění pro odložení transportního obalu&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;red&quot; class=&quot;font16&quot;&gt;TO54153&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;div style=&quot;margin:0.2em;text-align:left;margin-left:10px;&quot;&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;N.K. z vykládky:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:black; font-size:12pt;&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Načtené N.K.:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:black; font-size:12pt;&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Zbývá N.K. na T.O.:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:red; font-size:12pt;&quot;&gt;&lt;b&gt; 0&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Umístění"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Vratné obaly"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:54] step 163
EXEC dbo.ZCD_PREDPRIJEM_TO_KONEC_UM
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'PP.08',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   20,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_TO" ScreenType = "20" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti transportní obal&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód transportního obalu"/><Label Code="Text_2" Enabled="0" Visible="0" Text=""/><Label Code="Text_3" Enabled="0" Visible="0" Text=""/><Label Code="Text_4" Enabled="0" Visible="0" Text=""/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:54] step 164
EXEC dbo.ZCD_PREDPRIJEM_TO
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 20,
    @text1 = N'',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'ESC',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   60,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.YAT_MENU_SELECTED" ScreenType = "60" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" ForeColor="0,0,0" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;white&quot; class=&quot;font08&quot;&gt;Vyber činnost ze seznamu&lt;/font&gt;&lt;/p&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ViewType="LargeIcon" ImageColumnName="picture" ReturnValueColumnName="code"><Column Code="Label" Text="Název" Width="100" ConfirmEAN="0"/></ListView></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Odhlášení"/><MenuItem Code="Button_Ok" Enabled="0" Text="OK"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text="Párování mobilní tiskárny"/><MenuItem Code="Button_Cust_2" Enabled="0" Checked="0" Text="Moje výkony"/></Menu></UIDefinition>

-- ResultSet[1] (30 rows): Label, Code, picture
--   Kontrola nosičů na umístění | ZHD_OBAL_KONT | 
--   Vykládka na příjmu | ZB6_PR_VYKL | vykladka_na_prijmu
--   Předpříjem 2 | ZCD_PREDPRIJEM | predprijem
--   Příjem 10 | ZD2_PRIJEM | prijem
--   AutoStore | ZCB_AS_PORT | vychystavani_z_autostore
--   Kardex | ZBG_ZAKLADACE | univerzalni
--   Naskl./Preskl. - BS,NR | ZAI_PRESKL | zaskladneni_z_prijmu
--   Přeskladnění do RP | ZEM_PRESKL | univerzalni
--   Přeskladnění bez úkolu | YVC_PRESKL_BEZ_UK | preskladneni_volne
--   Přesun nosičů | ZB4_NOSIC_PRESUN | univerzalni
--   ... (20 more rows)

-- [2026-04-14 10:53:55] step 165
EXEC dbo.YAT_MENU_SELECTED
    @okno_typ = 100,
    @deviceID = N'100',
    @actionCode = N'ZCD_PREDPRIJEM',
    @menuCode = N'OK',
    @trace = 0
GO

-- ResultSet[0] (1 rows): 
--   20,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_TO" ScreenType = "20" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti transportní obal&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód transportního obalu"/><Label Code="Text_2" Enabled="0" Visible="0" Text=""/><Label Code="Text_3" Enabled="0" Visible="0" Text=""/><Label Code="Text_4" Enabled="0" Visible="0" Text=""/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:55] step 166
EXEC dbo.ZCD_PREDPRIJEM_TO
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 20,
    @text1 = N'TO14135',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'OK',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   22,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK" ScreenType = "22" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti nákladový kus z transportního obalu&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:#E14848&quot;&gt;&lt;b&gt;TO14135&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;N.K. z vykládky:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 0&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Zbývá N.K. na T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód nákladového kusu"/><Label Code="Text_2" Enabled="0" Visible="0" Text="Kód (ext.) N.K."/><Label Code="Text_3" Enabled="0" Visible="0"/><Label Code="Text_4" Enabled="0" Visible="0"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit T.O."/><Button Code="Button_2" Enabled="1" Visible="1" Text="1 Nákladový kus"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:55] step 167
EXEC dbo.ZCD_PREDPRIJEM_NK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'NK75270',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   110,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK_PR_SEZN" ScreenType = "110" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;10&quot; color=&quot;black&quot; class=&quot;font10&quot;&gt;Vyber příjemku pro nákladový kus&lt;br&gt;&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;11&quot; color=&quot;red&quot; class=&quot;font11&quot;&gt;NK75270&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="doklad" AllowSendNotPresentValues="1"><Column Code="par_nazev" Text="Partner" Width="130"/><Column Code="par_doklad" Text="Doklad ext. IS" Width="90"/><Column Code="prij_datum" Text="Plán. datum příjmu" Width="90"/><Column Code="doklad" Text="Doklad" Width="90"/></ListView><Button Code="Button_1" Enabled="1" Visible="1" Text="Karanténa"/><Button Code="Button_2" Enabled="1" Visible="1" Text="Všechny doklady"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="1" Checked="1" Text="Položky dokladu"/></Menu></UIDefinition>

-- ResultSet[1] (1 rows): par_nazev, par_doklad, prij_datum, doklad
--   TA_PAR_60904641261LkHn | PREOX / 25129        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000073     

-- [2026-04-14 10:53:55] step 168
EXEC dbo.ZCD_PREDPRIJEM_NK_PR_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 100,
    @text = N'10PR22600000073',
    @menuCode = N'OK',
    @button = N''
GO

-- ResultSet[0] (1 rows): 
--   70,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK_UM_CIL" ScreenType = "70" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;black&quot; class=&quot;font16&quot;&gt;Načti transportní obal a odlož na něj nákladový kus&lt;br&gt;&lt;br&gt;&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;div style=&quot;margin:0.2em;text-align:left;margin-left:10px;&quot;&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Nákladový kus:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font14&quot; style=&quot;color:red; font-size:14pt;&quot;&gt;&lt;b&gt; NK75270&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód transportního obalu"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Poškozeno"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="Hotovo"/><MenuItem Code="Button_Esc" Enabled="0" Checked="0" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:55] step 169
EXEC dbo.ZCD_PREDPRIJEM_NK_UM_CIL
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'',
    @menuCode = N'',
    @button = N'BUTTON_1',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   10,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK_UM_KARANTENA" ScreenType = "10" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti umístění&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;10&quot; color=&quot;gray&quot; class=&quot;font10&quot;&gt;Odlož nákladový kus na umístění typu&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;14&quot; color=&quot;red&quot; class=&quot;font14&quot;&gt;Karanténa&lt;br&gt;&lt;br&gt;&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;div style=&quot;margin:0.2em;text-align:left;margin-left:10px;&quot;&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Nákladový kus:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:red; font-size:12pt;&quot;&gt;&lt;b&gt; NK75270&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód umístění" TextAlign="TopCenter"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:55] step 170
EXEC dbo.ZCD_PREDPRIJEM_NK_UM_KARANTENA
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'KARANTENA',
    @menuCode = N'OK',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   22,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK" ScreenType = "22" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti nákladový kus z transportního obalu&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:#E14848&quot;&gt;&lt;b&gt;TO14135&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;N.K. z vykládky:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Zbývá N.K. na T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt; 0&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód nákladového kusu"/><Label Code="Text_2" Enabled="0" Visible="0" Text="Kód (ext.) N.K."/><Label Code="Text_3" Enabled="0" Visible="0"/><Label Code="Text_4" Enabled="0" Visible="0"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit T.O."/><Button Code="Button_2" Enabled="0" Visible="0" Text="1 Nákladový kus"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:55] step 171
EXEC dbo.ZCD_PREDPRIJEM_NK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'',
    @button = N'BUTTON_1',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   70,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_TO_KONEC_UM" ScreenType = "70" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;black&quot; class=&quot;font16&quot;&gt;Načti umístění pro odložení transportního obalu&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;red&quot; class=&quot;font16&quot;&gt;TO14135&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;div style=&quot;margin:0.2em;text-align:left;margin-left:10px;&quot;&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;N.K. z vykládky:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:black; font-size:12pt;&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Načtené N.K.:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:black; font-size:12pt;&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Zbývá N.K. na T.O.:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:red; font-size:12pt;&quot;&gt;&lt;b&gt; 0&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Umístění"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Vratné obaly"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:55] step 172
EXEC dbo.ZCD_PREDPRIJEM_TO_KONEC_UM
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'PP.05',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   20,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_TO" ScreenType = "20" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti transportní obal&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód transportního obalu"/><Label Code="Text_2" Enabled="0" Visible="0" Text=""/><Label Code="Text_3" Enabled="0" Visible="0" Text=""/><Label Code="Text_4" Enabled="0" Visible="0" Text=""/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:53:55] step 173
EXEC dbo.ZCD_PREDPRIJEM_TO
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 20,
    @text1 = N'',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'ESC',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   60,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.YAT_MENU_SELECTED" ScreenType = "60" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" ForeColor="0,0,0" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;white&quot; class=&quot;font08&quot;&gt;Vyber činnost ze seznamu&lt;/font&gt;&lt;/p&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ViewType="LargeIcon" ImageColumnName="picture" ReturnValueColumnName="code"><Column Code="Label" Text="Název" Width="100" ConfirmEAN="0"/></ListView></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Odhlášení"/><MenuItem Code="Button_Ok" Enabled="0" Text="OK"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text="Párování mobilní tiskárny"/><MenuItem Code="Button_Cust_2" Enabled="0" Checked="0" Text="Moje výkony"/></Menu></UIDefinition>

-- ResultSet[1] (30 rows): Label, Code, picture
--   Kontrola nosičů na umístění | ZHD_OBAL_KONT | 
--   Vykládka na příjmu | ZB6_PR_VYKL | vykladka_na_prijmu
--   Předpříjem 2 | ZCD_PREDPRIJEM | predprijem
--   Příjem 10 | ZD2_PRIJEM | prijem
--   AutoStore | ZCB_AS_PORT | vychystavani_z_autostore
--   Kardex | ZBG_ZAKLADACE | univerzalni
--   Naskl./Preskl. - BS,NR | ZAI_PRESKL | zaskladneni_z_prijmu
--   Přeskladnění do RP | ZEM_PRESKL | univerzalni
--   Přeskladnění bez úkolu | YVC_PRESKL_BEZ_UK | preskladneni_volne
--   Přesun nosičů | ZB4_NOSIC_PRESUN | univerzalni
--   ... (20 more rows)

