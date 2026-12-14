-- PROC EXEC log
-- Customer: EMG
-- Started: 2026-04-14 10:52:37

-- [2026-04-14 10:52:37] step 1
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

-- [2026-04-14 10:52:37] step 2
EXEC dbo.ZCD_PREDPRIJEM_TO
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 20,
    @text1 = N'TO62192',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'OK',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   22,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK" ScreenType = "22" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti nákladový kus z transportního obalu&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:#E14848&quot;&gt;&lt;b&gt;TO62192&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;N.K. z vykládky:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 0&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Zbývá N.K. na T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód nákladového kusu"/><Label Code="Text_2" Enabled="0" Visible="0" Text="Kód (ext.) N.K."/><Label Code="Text_3" Enabled="0" Visible="0"/><Label Code="Text_4" Enabled="0" Visible="0"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit T.O."/><Button Code="Button_2" Enabled="1" Visible="1" Text="1 Nákladový kus"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:52:37] step 3
EXEC dbo.ZCD_PREDPRIJEM_NK
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 21,
    @text1 = N'NK48289',
    @text2 = N'',
    @text3 = N'',
    @text4 = N'',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   110,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK_PR_SEZN" ScreenType = "110" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;10&quot; color=&quot;black&quot; class=&quot;font10&quot;&gt;Vyber příjemku pro nákladový kus&lt;br&gt;&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;11&quot; color=&quot;red&quot; class=&quot;font11&quot;&gt;NK48289&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;" TextAlign="TopCenter"/><ListView Code="List" Enabled="1" Visible="1" FullRowSelect="1" ReturnValueColumnName="doklad" AllowSendNotPresentValues="1"><Column Code="par_nazev" Text="Partner" Width="130"/><Column Code="par_doklad" Text="Doklad ext. IS" Width="90"/><Column Code="prij_datum" Text="Plán. datum příjmu" Width="90"/><Column Code="doklad" Text="Doklad" Width="90"/></ListView><Button Code="Button_1" Enabled="1" Visible="1" Text="Karanténa"/><Button Code="Button_2" Enabled="1" Visible="1" Text="Všechny doklady"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/><MenuItem Code="Button_Cust_1" Enabled="1" Checked="1" Text="Položky dokladu"/></Menu></UIDefinition>

-- ResultSet[1] (1 rows): par_nazev, par_doklad, prij_datum, doklad
--   TA_PAR_20299986240Lbbs | PRMOG / 20525        | Tue Apr 14 2026 02:00:00 GMT+0200 (středoevropský letní čas) | 10PR22600000068     

-- [2026-04-14 10:52:37] step 4
EXEC dbo.ZCD_PREDPRIJEM_NK_PR_SEZN
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 100,
    @text = N'10PR22600000068',
    @menuCode = N'OK',
    @button = N''
GO

-- ResultSet[0] (1 rows): 
--   70,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK_UM_CIL" ScreenType = "70" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;black&quot; class=&quot;font16&quot;&gt;Načti transportní obal a odlož na něj nákladový kus&lt;br&gt;&lt;br&gt;&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;div style=&quot;margin:0.2em;text-align:left;margin-left:10px;&quot;&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Nákladový kus:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font14&quot; style=&quot;color:red; font-size:14pt;&quot;&gt;&lt;b&gt; NK48289&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód transportního obalu"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Poškozeno"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="Hotovo"/><MenuItem Code="Button_Esc" Enabled="0" Checked="0" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:52:38] step 5
EXEC dbo.ZCD_PREDPRIJEM_NK_UM_CIL
    @deviceID = N'100',
    @trace = 0,
    @okno_typ = 10,
    @text = N'TO62192',
    @menuCode = N'OK',
    @button = N'',
    @checkEANCompleted = N''
GO

-- ResultSet[0] (1 rows): 
--   22,<UIDefinition xmlns = "http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode = "dbo.ZCD_PREDPRIJEM_NK" ScreenType = "22" ExtendedParameters = "1"  >
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK&quot;&gt;&lt;b&gt;Načti nákladový kus z transportního obalu&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;span class=&quot;font19 vmch2&quot; style=&quot;font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:#E14848&quot;&gt;&lt;b&gt;TO62192&lt;br&gt;&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;br&gt;&lt;div style=&quot;margin-left: 10px; text-align: left;&quot;&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;N.K. z vykládky:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Načtené N.K.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:BLACK&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;div style=&quot;display: flex; flex-wrap: wrap;&quot;&gt;&lt;div style=&quot;flex: 0 0 40%;&quot;&gt;&lt;span class=&quot;font13 vmclabel&quot; style=&quot;font-size:13pt;color:#000000cb&quot;&gt;Zbývá N.K. na T.O.:&lt;/span&gt;&lt;/div&gt;&lt;div style=&quot;flex: 1 1 50%; &quot;&gt;&lt;span class=&quot;font13 vmcvalue&quot; style=&quot;font-size:13pt;color:#E14848&quot;&gt;&lt;b&gt; 0&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Kód nákladového kusu"/><Label Code="Text_2" Enabled="0" Visible="0" Text="Kód (ext.) N.K."/><Label Code="Text_3" Enabled="0" Visible="0"/><Label Code="Text_4" Enabled="0" Visible="0"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><TextBox Code="Edit_text_2" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_3" Enabled="0" Visible="0" ConfirmEAN="0"/><TextBox Code="Edit_text_4" Enabled="0" Visible="0" ConfirmEAN="0"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Ukončit T.O."/><Button Code="Button_2" Enabled="0" Visible="0" Text="1 Nákladový kus"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:52:38] step 6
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
<UIElements><Label Code="Text_title" Enabled="1" Visible="1" Text="&lt;p align=&quot;left&quot;&gt;&lt;font size=&quot;8&quot; color=&quot;black&quot; class=&quot;font08&quot;&gt;Předpříjem 2&lt;/font&gt;&lt;/p&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;black&quot; class=&quot;font16&quot;&gt;Načti umístění pro odložení transportního obalu&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;b&gt;&lt;p align=&quot;center&quot;&gt;&lt;font size=&quot;16&quot; color=&quot;red&quot; class=&quot;font16&quot;&gt;TO62192&lt;/font&gt;&lt;/p&gt;&lt;/b&gt;&lt;div style=&quot;margin:0.2em;text-align:left;margin-left:10px;&quot;&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;N.K. z vykládky:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:black; font-size:12pt;&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Načtené N.K.:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:black; font-size:12pt;&quot;&gt;&lt;b&gt; 1&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:gray; font-size:12pt;&quot;&gt;&lt;b&gt;Zbývá N.K. na T.O.:&lt;/b&gt;&lt;/span&gt;&lt;span class=&quot;font12&quot; style=&quot;color:red; font-size:12pt;&quot;&gt;&lt;b&gt; 0&lt;br&gt;&lt;/b&gt;&lt;/span&gt;&lt;/div&gt;" TextAlign="TopCenter"/><Label Code="Text_1" Enabled="1" Visible="1" Text="Umístění"/><TextBox Code="Edit_text_1" Enabled="1" Visible="1" ConfirmEAN="1"/><Button Code="Button_1" Enabled="1" Visible="1" Text="Vratné obaly"/></UIElements><Menu RightMenuButtonCode="Button_Esc"><MenuItem Code="Button_OK" Enabled="1" Checked="1" Text="OK"/><MenuItem Code="Button_Esc" Enabled="1" Checked="1" Text="Zpět"/><MenuItem Code="Button_End" Enabled="0" Checked="0" Text="Ukončit"/></Menu></UIDefinition>

-- [2026-04-14 10:52:38] step 7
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

-- [2026-04-14 10:52:38] step 8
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

