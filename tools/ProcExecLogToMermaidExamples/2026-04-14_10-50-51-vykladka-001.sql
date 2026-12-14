-- PROC EXEC log
-- Customer: EMG
-- Started: 2026-04-14 10:50:51

-- [2026-04-14 10:50:51] step 1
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

-- [2026-04-14 10:50:52] step 2
EXEC dbo.ZB6_PR_VYKL_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 30,
    @text = N'10AP2600000067',
    @menuCode = N'OK',
    @button = N''
GO

-- ResultSet[0] (1 rows): 
--   10,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_SPZ" ScreenType = "10" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Zadej reg. značku vozidla&lt;/b&gt;&lt;/span&gt;&lt;br&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Reg. značka vozidla" TextAlign="TopCenter"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" Text="3R2 3191" ConfirmEAN="1"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:50:52] step 3
EXEC dbo.ZB6_PR_VYKL_SPZ
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'3R2 3191',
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

-- [2026-04-14 10:50:52] step 4
EXEC dbo.ZB6_PR_VYKL_DOPRAVCE_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 30,
    @text = N'0',
    @menuCode = N'OK'
GO

-- ResultSet[0] (1 rows): 
--   21,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_INT_STITEK" ScreenType = "21" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Zadej množství nákladových kusů a načti transportní obal&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;10AP2600000067&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad (ext.):&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;TA_AVIZO_2292311ABUM&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Reg. značka vozidla:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;3R2 3191&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Množství nákladových kusů"/><Label Code="Text_2" Enabled="1" Visible="1" Text="Kód transportního obalu"/><Label Code="Text_3" Enabled="0" Visible="0" Text="Text_3"/><Label Code="Text_4" Enabled="0" Visible="0" Text="Text 4"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" Focus="1"/><TextBox Code="Edit_text_2" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit vykládku"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Přerušit vykládku"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:50:52] step 5
EXEC dbo.ZB6_PR_VYKL_TO_INT_STITEK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'1',
    @text2 = N'TO62192',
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

-- [2026-04-14 10:50:52] step 6
EXEC dbo.ZB6_PR_VYKL_TO_TYP
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 30,
    @text = N'EURO_DMG',
    @menuCode = N'OK'
GO

-- ResultSet[0] (1 rows): 
--   10,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_UM" ScreenType = "10" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti cílové umístění transportního obalu&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Kód T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;TO62192&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Množství nákladových kusů:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;1&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód umístění" TextAlign="TopCenter"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:50:54] step 7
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
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Zadej množství nákladových kusů a načti transportní obal&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;10AP2600000067&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad (ext.):&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font15 vmcvalue&quot; style=&quot;font-size:15pt;color:#E14848&quot;&gt;&lt;b&gt;TA_AVIZO_2292311ABUM&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Reg. značka vozidla:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;3R2 3191&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Množství nákladových kusů"/><Label Code="Text_2" Enabled="1" Visible="1" Text="Kód transportního obalu"/><Label Code="Text_3" Enabled="0" Visible="0" Text="Text_3"/><Label Code="Text_4" Enabled="0" Visible="0" Text="Text 4"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" Focus="1"/><TextBox Code="Edit_text_2" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit vykládku"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Přerušit vykládku"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:50:54] step 8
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
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načetl jsi všechny transportní obaly z vykládky?&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;10AP2600000067&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad (ext.):&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;TA_AVIZO_2292311ABUM&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Reg. značka vozidla:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;3R2 3191&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;1&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Celkový počet N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;1&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><TextBox Code="Edit_text_1" Enabled="0" Visible="0" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Tisk seznamu T.O."/><Button Code="Button_2" Enabled="0" Visible="0" Text="Button_2"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="Ano"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Ne"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:50:54] step 9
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

-- [2026-04-14 10:50:55] step 10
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

-- [2026-04-14 10:50:55] step 11
EXEC dbo.YXM_TISK_LIB_TISK_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 30,
    @text = N'SMB.P09',
    @menuCode = N'OK'
GO

-- ResultSet[0] (1 rows): 
--   80,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZB6_PR_VYKL_TO_KONEC_INFO" ScreenType = "80" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Vykládka na příjmu&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načetl jsi všechny transportní obaly z vykládky?&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;10AP2600000067&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Doklad (ext.):&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;TA_AVIZO_2292311ABUM&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Reg. značka vozidla:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt;3R2 3191&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;1&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Celkový počet N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt;1&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><TextBox Code="Edit_text_1" Enabled="0" Visible="0" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Tisk seznamu T.O."/><Button Code="Button_2" Enabled="0" Visible="0" Text="Button_2"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="Ano"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Ne"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="0" Checked="0" Text=""/></Menu></UIDefinition>

-- [2026-04-14 10:50:55] step 12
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

-- [2026-04-14 10:50:56] step 13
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

