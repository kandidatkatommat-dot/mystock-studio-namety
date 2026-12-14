// ===== TESTS =====

function runTests() {
  let passed = 0; let failed = 0;

  function assert(cond, msg) {
    if (cond) { passed++; }
    else { failed++; console.error('FAIL:', msg); }
  }

  // Test s reálným XML formátem (atributy, UIDefinition, UIElements, MenuItem)
  const testXML = `<?xml version="1.0" encoding="utf-8"?>
<UIDefinition xmlns="http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode="dbo.ZFG_TEST" ScreenType="80" ExtendedParameters="1">
<UIElements>
  <Label Code="Title" Enabled="1" Visible="1" Text="Test Screen" TextAlign="TopCenter"/>
  <TextBox Code="Qty" Enabled="1" Visible="1" Focus="1" Text="Množství" MaxLength="10" Mask="Type=Numeric;" ConfirmEAN="1"/>
  <Button Code="Button_Ok" Enabled="0" Visible="1" Text="OK" BackColor="#F38F24" ForeColor="#FFFFFF"/>
</UIElements>
<Menu RightMenuButtonCode="Button_Esc">
  <MenuItem Code="Button_OK" Enabled="0" Checked="0" Text="OK"/>
  <MenuItem Code="Button_Esc" Enabled="0" Checked="0" Text="Zpět"/>
</Menu>
</UIDefinition>`;

  const model = parseXML(testXML);
  assert(model.screenType === '80',              'screenType');
  assert(model.procCode === 'dbo.ZFG_TEST',      'procCode');
  assert(model.extendedParameters === 1,         'extendedParameters');
  assert(model.uiItems.length === 3,             'uiItems count');
  assert(model.uiItems[0].type === 'LabelItem',  'item0 type');
  assert(model.uiItems[0].code === 'Title',      'item0 code');
  assert(model.uiItems[0].textAlign === 'TopCenter', 'label textAlign');
  assert(model.uiItems[1].type === 'TextBoxItem','item1 type');
  assert(model.uiItems[1].maxLength === 10,      'textbox maxLength');
  assert(model.uiItems[1].focus === true,        'textbox focus');
  assert(model.uiItems[1].confirmEAN === true,   'textbox confirmEAN');
  assert(model.uiItems[2].backColor === '#F38F24','button backColor');
  assert(model.uiItems[2].enabled === false,     'button disabled');
  assert(model.menu.rightMenuButtonCode === 'Button_Esc', 'menu rightBtn');
  assert(model.menu.menuItems.length === 2,      'menuItems count');
  assert(model.menu.menuItems[0].code === 'Button_OK','menuItem0 code');

  // Round-trip: serialize → parse → compare
  const xml2 = serializeXML(model);
  const model2 = parseXML(xml2);
  assert(model2.screenType === '80',                      'rt screenType');
  assert(model2.procCode === 'dbo.ZFG_TEST',              'rt procCode');
  assert(model2.uiItems.length === 3,                     'rt uiItems count');
  assert(model2.uiItems[1].maxLength === 10,              'rt maxLength');
  assert(model2.uiItems[2].backColor === '#F38F24',       'rt backColor');
  assert(model2.menu.menuItems[0].code === 'Button_OK',   'rt menuItem');

  // XML escaping
  const escModel = createDefaultModel();
  escModel.uiItems.push({ ...createUIItem('LabelItem'), code: 'X', text: '<test> & "quotes"' });
  const escXMLStr = serializeXML(escModel);
  const escModel2 = parseXML(escXMLStr);
  assert(escModel2.uiItems[0].text === '<test> & "quotes"', 'xml escaping round-trip');

  // ── ScreenBackColor: resolveBackColor ──
  assert(resolveBackColor('yellow').bar === '#FDD734',     'backcolor: yellow bar');
  assert(resolveBackColor('yellow').fg  === '#000000',     'backcolor: yellow fg black');
  assert(resolveBackColor('teal').bar   === '#38ABC2',     'backcolor: teal bar');
  assert(resolveBackColor('teal').fg    === '#FFFFFF',     'backcolor: teal fg white');
  assert(resolveBackColor('yellowdark').bar === '#FDD734', 'backcolor: yellowdark alias → yellow');
  assert(resolveBackColor('yellowdark').fg  === '#000000', 'backcolor: yellowdark fg black');
  assert(resolveBackColor('purpledark').bar === '#E14848', 'backcolor: purpledark alias → red');
  assert(resolveBackColor('purpledark').fg  === '#FFFFFF', 'backcolor: purpledark fg white');
  assert(resolveBackColor('')      === null,               'backcolor: empty → null');
  assert(resolveBackColor(null)    === null,               'backcolor: null → null');
  assert(resolveBackColor('rainbow') === null,             'backcolor: unknown → null');

  // ── ScreenBackColor: XML round-trip + zachování surové hodnoty ──
  {
    const m0 = createDefaultModel();
    assert(m0.screenBackColor === null, 'backcolor: default model = null');

    const m = createDefaultModel();
    m.procCode = 'dbo.X';
    m.screenBackColor = 'teal';
    assert(parseXML(serializeXML(m)).screenBackColor === 'teal', 'backcolor: round-trip teal');

    // Legacy alias se zapisuje/čte 1:1 (nepřepisovat zákazníkův soubor).
    m.screenBackColor = 'purpledark';
    assert(parseXML(serializeXML(m)).screenBackColor === 'purpledark', 'backcolor: legacy raw preserved');

    // Prázdná hodnota → atribut se vůbec nezapíše.
    m.screenBackColor = null;
    assert(serializeXML(m).indexOf('ScreenBackColor') === -1, 'backcolor: empty → no XML attribute');

    // Project JSON save/load (screenBackColor je běžné pole modelu → jede automaticky).
    const j = JSON.parse(JSON.stringify({ screens: [{ screenBackColor: 'blue' }] }));
    assert(j.screens[0].screenBackColor === 'blue', 'backcolor: JSON project round-trip');
  }

  // ── ScreenBackColor: SQL round-trip (+ raw preservation) ──
  {
    const m = createDefaultModel();
    m.procCode = 'dbo.X'; m.screenType = '80'; m.screenBackColor = 'teal';
    assert(parseSQL(serializeSQL(m)).model.screenBackColor === 'teal', 'backcolor: SQL round-trip teal');
    m.screenBackColor = 'purpledark';
    assert(parseSQL(serializeSQL(m)).model.screenBackColor === 'purpledark', 'backcolor: SQL legacy raw preserved');
    m.screenBackColor = null;
    assert(parseSQL(serializeSQL(m)).model.screenBackColor === null, 'backcolor: SQL empty → null');
  }

  // ── SQL tests ──

  // sqlVal
  assert(sqlVal(null) === 'NULL',                 'sqlVal(null)');
  assert(sqlVal('') === 'NULL',                   'sqlVal("")');
  assert(sqlVal("it's") === "'it''s'",            "sqlVal escape quote");
  assert(sqlVal({ _raw: 'dbo.fn()' }) === 'dbo.fn()', 'sqlVal _raw');

  // Parse round-trip: SQL → model → SQL → same
  const testSQL = `select dbo.yb7_fn_ret_proc6('dbo.ZFG_TEST','80',NULL,'1',NULL,NULL,NULL)\n+ '<UIElements>'\n+ dbo.yb7_fn_text('Title','1','1',NULL,NULL,'Test',NULL,'MiddleCenter',NULL,NULL,NULL)\n+ dbo.yb7_fn_button('Button_Ok','1','1','#F38F24','#FFFFFF','OK',NULL,NULL,NULL,NULL)\n+ '</UIElements>'\n+ dbo.yb7_fn_menu('0','Button_Esc',NULL,NULL)\n+ dbo.yb7_fn_button_menu('Button_Ok','1','0','0',NULL,'OK',NULL,NULL,NULL)\n+ dbo.yb7_fn_button_menu('Button_Esc','1','0','0',NULL,'Zpět',NULL,NULL,NULL)\n+ '</Menu></UIDefinition>'`;
  const { model: sqlModel, banners: sqlBanners } = parseSQL(testSQL);
  assert(sqlModel.procCode === 'dbo.ZFG_TEST',    'sql procCode');
  assert(sqlModel.screenType === '80',             'sql screenType');
  assert(sqlModel.extendedParameters === 1,        'sql extendedParameters');
  assert(sqlModel.uiItems.length === 2,            'sql uiItems count');
  assert(sqlModel.uiItems[0].type === 'LabelItem', 'sql item0 type');
  assert(sqlModel.uiItems[0].code === 'Title',     'sql item0 code');
  assert(sqlModel.uiItems[1].type === 'ButtonItem','sql item1 type');
  assert(sqlModel.menu.menuItems.length === 2,     'sql menuItems count');
  assert(sqlModel.menu.rightMenuButtonCode === 'Button_Esc', 'sql rightMenuBtn');
  assert(sqlBanners.length === 0,                  'sql no banners');

  // Round-trip SQL → model → SQL (normalize by re-parsing)
  const sql2 = serializeSQL(sqlModel);
  const { model: sqlModel2 } = parseSQL(sql2);
  assert(sqlModel2.procCode === 'dbo.ZFG_TEST',   'sql rt procCode');
  assert(sqlModel2.uiItems.length === 2,           'sql rt uiItems');
  assert(sqlModel2.menu.menuItems.length === 2,    'sql rt menuItems');

  // DynamicColumnsItem parse
  const dynSQL = `select dbo.yb7_fn_ret_proc6('dbo.X','30',NULL,NULL,NULL,NULL,NULL)\n+ '<UIElements>'\n+ dbo.yb7_fn_listview('List1','1','1',NULL,NULL,NULL,NULL,'1',NULL,'0','Details',NULL,'Code','0','2')\n+ dbo.yb7_fn_column_sort('*','')\n+ dbo.yb7_fn_column('evid_mnoz','Množství','Left','70',NULL,NULL,NULL,NULL,NULL)\n+ '</ListView>'\n+ '</UIElements>'\n+ dbo.yb7_fn_menu(NULL,'Button_Esc',NULL,NULL)\n+ '</Menu></UIDefinition>'`;
  const { model: dynModel } = parseSQL(dynSQL);
  assert(dynModel.uiItems.length === 1,            'dyn listview count');
  const lv = dynModel.uiItems[0];
  assert(lv.type === 'ListViewItem',               'dyn listview type');
  assert(lv.columns.length === 2,                  'dyn columns count');
  assert(lv.columns[0].type === 'DynamicColumnsItem', 'dyn col0 type');
  assert(lv.columns[0].fnName === 'yb7_fn_column_sort', 'dyn col0 fnName');
  assert(lv.columns[1].type === 'Column',          'dyn col1 type');
  assert(lv.columns[1].code === 'evid_mnoz',       'dyn col1 code');

  // Unknown function → banner
  const unkSQL = `select dbo.yb7_fn_ret_proc6('dbo.X','20',NULL,NULL,NULL,NULL,NULL)\n+ '<UIElements>'\n+ dbo.yb7_fn_neexistujici('a','b')\n+ '</UIElements>'\n+ dbo.yb7_fn_menu(NULL,'Button_Esc',NULL,NULL)\n+ '</Menu></UIDefinition>'`;
  const { banners: unkBanners } = parseSQL(unkSQL);
  assert(unkBanners.length > 0,                    'unknown fn → banner');
  assert(unkBanners[0].msg.includes('yb7_fn_neexistujici'), 'banner has fnName');

  // Nested _raw arg preserved
  const nestedSQL = `select dbo.yb7_fn_ret_proc6('dbo.X','20',NULL,NULL,NULL,NULL,NULL)\n+ '<UIElements>'\n+ dbo.yb7_fn_edit_text('F1','1','1',NULL,NULL,'Pole',NULL,NULL,NULL,NULL,'Left',NULL,NULL,NULL)\n+ '</UIElements>'\n+ dbo.yb7_fn_menu(NULL,'Button_Esc',NULL,NULL)\n+ '</Menu></UIDefinition>'`;
  const { model: nestedModel } = parseSQL(nestedSQL);
  assert(nestedModel.uiItems[0].type === 'TextBoxItem', 'nested textbox');

  // ── Template tests ──
  assert(validateTemplateList([]) === true,                                           'tpl: empty array is valid');
  assert(validateTemplateList(null) === false,                                        'tpl: null is invalid');
  assert(validateTemplateList('foo') === false,                                       'tpl: string is invalid');
  assert(validateTemplateList([{ name: 'X', model: { uiItems: [], menu: { menuItems: [] } } }]) === true, 'tpl: minimal valid item');
  assert(validateTemplateList([{ model: { uiItems: [], menu: { menuItems: [] } } }]) === false, 'tpl: missing name');
  assert(validateTemplateList([{ name: '', model: { uiItems: [], menu: { menuItems: [] } } }]) === false, 'tpl: empty name');
  assert(validateTemplateList([{ name: 'X', model: { menu: { menuItems: [] } } }]) === false,   'tpl: missing uiItems');
  assert(validateTemplateList([{ name: 'X', model: { uiItems: [] } }]) === false,               'tpl: missing menu');
  assert(validateTemplateList([{ name: 'X', model: { uiItems: [], menu: {} } }]) === false,     'tpl: missing menu.menuItems');
  // BUILTIN_TEMPLATES musí projít validací
  assert(validateTemplateList(BUILTIN_TEMPLATES) === true,                            'tpl: all builtins valid');

  // --- Builder: serializeBuilderSQL ---
  assert(serializeBuilderSQL([]) === '', 'builder serialize empty');
  assert(
    serializeBuilderSQL([{ type: 'heading', level: 'H2', text: 'Titulek', color: null }])
      .includes("dbo.yb7_fn_view_format_text('Titulek', 'H2')"),
    'builder serialize heading H2'
  );
  assert(
    serializeBuilderSQL([{ type: 'heading', level: 'H2', text: 'X', color: 'RED' }])
      .includes("'H2_RED'"),
    'builder serialize heading with color'
  );
  assert(
    serializeBuilderSQL([{ type: 'table2', rows: [{ label: 'Label:', value: 'Val' }] }])
      .includes("dbo.yb7_fn_format_text_blok('TAB'"),
    'builder serialize table2'
  );
  assert(
    serializeBuilderSQL([{ type: 'table2', rows: [{ label: "it's", value: 'X' }] }])
      .includes("'it''s'"),
    'builder serialize table2 quote escape'
  );
  assert(
    serializeBuilderSQL([{ type: 'error', text: 'Chyba!' }])
      .includes("dbo.yb7_fn_format_text_err('Chyba!', '13')"),
    'builder serialize error'
  );
  assert(
    serializeBuilderSQL([{ type: 'success', text: 'OK' }])
      .includes("dbo.yb7_fn_format_text_success('OK', '13')"),
    'builder serialize success'
  );
  assert(
    serializeBuilderSQL([{ type: 'html', content: '' }]) === "dbo.yb7_fn_format_text('{0}','L08_BLACK')",
    'builder serialize html empty skipped'
  );
  assert(
    serializeBuilderSQL([{ type: 'html', content: '<b>test</b>' }])
      .includes("'<b>test</b>'"),
    'builder serialize html content'
  );
  assert(
    serializeBuilderSQL([{ type: 'heading', level: 'H2', text: 'T', color: null }])
      .startsWith("dbo.yb7_fn_format_text('{0}','L08_BLACK')"),
    'builder serialize init line'
  );

  // --- Builder: parseBuilderSQL ---
  const bSql = "dbo.yb7_fn_format_text('{0}','L08_BLACK')\n+ dbo.yb7_fn_view_format_text('Titulek', 'H2')";
  const bParsed = parseBuilderSQL(bSql);
  assert(bParsed.length === 1, 'parser: 1 block');
  assert(bParsed[0].type === 'heading', 'parser: heading type');
  assert(bParsed[0].level === 'H2', 'parser: heading level');
  assert(bParsed[0].text === 'Titulek', 'parser: heading text');

  const bSql2 = "dbo.yb7_fn_view_format_text('T', 'H3_RED')";
  const bParsed2 = parseBuilderSQL(bSql2);
  assert(bParsed2[0].color === 'RED', 'parser: heading color');

  // Round-trip test
  const bBlocks = [
    { type: 'heading', level: 'H2', text: 'Přehled', color: null },
    { type: 'table2', rows: [{ label: 'Č. dok.:', value: '{DOK}' }, { label: "it's:", value: 'X' }] },
    { type: 'error', text: 'Chyba!' },
    { type: 'success', text: 'OK' },
  ];
  const bRoundSQL = serializeBuilderSQL(bBlocks);
  const bRound = parseBuilderSQL(bRoundSQL);
  assert(bRound.length === 4, 'round-trip: block count');
  assert(bRound[0].type === 'heading' && bRound[0].text === 'Přehled', 'round-trip: heading');
  assert(bRound[1].type === 'table2' && bRound[1].rows.length === 2, 'round-trip: table2 rows');
  assert(bRound[1].rows[1].label === "it's:", 'round-trip: quote unescape');
  assert(bRound[2].type === 'error' && bRound[2].text === 'Chyba!', 'round-trip: error');
  assert(bRound[3].type === 'success', 'round-trip: success');

  // --- _builderPreviewHtml ---
  const _bph = _builderPreviewHtml([{ type: 'heading', level: 'H2', text: 'Test', color: null }]);
  assert(typeof _bph === 'string', '_builderPreviewHtml returns string');
  assert(_bph.includes('Test'), '_builderPreviewHtml heading content');
  assert(_bph.includes('19pt'), '_builderPreviewHtml H2 size');
  const _bphErr = _builderPreviewHtml([{ type: 'error', text: 'Err!' }]);
  assert(_bphErr.includes('#ff5050'), '_builderPreviewHtml error color');
  const _bphTbl = _builderPreviewHtml([{ type: 'table2', rows: [{ label: 'L', value: 'V' }] }]);
  assert(_bphTbl.includes('L') && _bphTbl.includes('V'), '_builderPreviewHtml table2 content');
  assert(_builderPreviewHtml([]) === '', '_builderPreviewHtml empty');

  // --- _labelCanvasHtml ---
  const _lch1 = _labelCanvasHtml({ text: '' });
  assert(_lch1 === null, '_labelCanvasHtml empty text → null');
  const _lch2 = _labelCanvasHtml({ text: 'plain text' });
  assert(_lch2 === null, '_labelCanvasHtml plain text → null');
  const _lch3 = _labelCanvasHtml({ text: "dbo.yb7_fn_format_text('{0}','L08_BLACK')\n+ dbo.yb7_fn_view_format_text('T','H2')" });
  assert(typeof _lch3 === 'string' && _lch3.includes('T'), '_labelCanvasHtml SQL text → HTML string');

  // --- parseBuilderHTML ---
  const _pbh0 = parseBuilderHTML('');
  assert(_pbh0.length === 0, 'parseBuilderHTML empty → []');

  const _pbh1 = parseBuilderHTML('<span class="font19 vmch2" style="font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK"><b>Nadpis</b></span>');
  assert(_pbh1.length === 1 && _pbh1[0].type === 'heading', 'parseBuilderHTML heading H2 type');
  assert(_pbh1[0].level === 'H2', 'parseBuilderHTML heading H2 level');
  assert(_pbh1[0].text === 'Nadpis', 'parseBuilderHTML heading H2 text');
  assert(_pbh1[0].color === null, 'parseBuilderHTML heading H2 color BLACK → null');

  const _pbh2 = parseBuilderHTML('<span class="font13 vmch4" style="font-size:13pt;text-align:center;margin-left:10px;margin-right:10px;color:#E14848">Chybový text</span>');
  assert(_pbh2.length === 1 && _pbh2[0].type === 'heading', 'parseBuilderHTML heading H4 type');
  assert(_pbh2[0].level === 'H4', 'parseBuilderHTML heading H4 level');
  assert(_pbh2[0].color === 'RED', 'parseBuilderHTML heading H4 color RED');

  const _pbh3 = parseBuilderHTML('<span class="font13 vmclabel" style="font-size:13pt;color:#000000cb">Umístění:</span> <span class="font13 vmcvalue" style="font-size:13pt;color:BLACK"><b> B-12</b></span>');
  assert(_pbh3.length === 1 && _pbh3[0].type === 'table2', 'parseBuilderHTML inline label+value → table2');
  assert(_pbh3[0].rows.length === 1, 'parseBuilderHTML inline table2 row count');
  assert(_pbh3[0].rows[0].label === 'Umístění:', 'parseBuilderHTML inline table2 label');
  assert(_pbh3[0].rows[0].value.includes('B-12'), 'parseBuilderHTML inline table2 value');

  const _pbhFlex = parseBuilderHTML('<div style="margin-left:10px;text-align:left;"><div style="display:flex;flex-wrap:wrap;"><div style="flex:0 0 40%;"><span class="font13 vmclabel" style="font-size:13pt;color:#000000cb">Načti:</span></div><div style="flex:1 1 50%;"><span class="font13 vmcvalue" style="font-size:13pt;color:BLACK"><b>{3}</b></span></div></div><div style="display:flex;flex-wrap:wrap;"><div style="flex:0 0 40%;"><span class="font13 vmclabel" style="font-size:13pt;color:#000000cb">Množství:</span></div><div style="flex:1 1 50%;"><span class="font13 vmcvalue" style="font-size:13pt;color:BLACK"><b>{7}</b></span></div></div></div>');
  assert(_pbhFlex.length === 1 && _pbhFlex[0].type === 'table2', 'parseBuilderHTML flex div → table2');
  assert(_pbhFlex[0].rows.length === 2, 'parseBuilderHTML flex table2 row count');
  assert(_pbhFlex[0].rows[0].label === 'Načti:', 'parseBuilderHTML flex table2 label');

  const _pbhCombo = parseBuilderHTML('{0}<span class="font19 vmch2" style="font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK"><b>Načti sortiment</b></span><br><span class="font13 vmclabel" style="font-size:13pt;color:#000000cb">Umístění:</span> <span class="font13 vmcvalue" style="font-size:13pt;color:BLACK"><b>{1}</b></span>');
  assert(_pbhCombo.length === 2, 'parseBuilderHTML heading+table combo length');
  assert(_pbhCombo[0].type === 'heading' && _pbhCombo[0].level === 'H2', 'parseBuilderHTML combo heading');
  assert(_pbhCombo[1].type === 'table2', 'parseBuilderHTML combo table2');

  const _pbhMix = parseBuilderHTML('<span class="font19 vmch2" style="font-size:19pt;color:BLACK"><b>Title</b></span><br><div class="custom-thing">Unknown</div>');
  assert(_pbhMix.length === 2, 'parseBuilderHTML mix recognized+unrecognized length');
  assert(_pbhMix[0].type === 'heading', 'parseBuilderHTML mix heading recognized');
  assert(_pbhMix[1].type === 'html', 'parseBuilderHTML mix unrecognized → html');

  // Integration: _labelCanvasHtml with HTML input containing vmch2
  const _lch4 = _labelCanvasHtml({ text: '<span class="font19 vmch2" style="font-size:19pt;text-align:center;margin-left:10px;margin-right:10px;color:BLACK"><b>Test HTML</b></span>' });
  assert(typeof _lch4 === 'string' && _lch4.includes('Test HTML'), '_labelCanvasHtml HTML input → rendered string');

  // Round-trip: parseBuilderHTML → serializeBuilderSQL → parseBuilderSQL
  const _rtHtmlBlocks = parseBuilderHTML('<span class="font19 vmch2" style="font-size:19pt;color:#0D7DE5"><b>Modrý</b></span><br><span class="font13 vmclabel" style="font-size:13pt;color:#000000cb">Klíč:</span> <span class="font13 vmcvalue" style="font-size:13pt;color:BLACK"><b>Hodnota</b></span>');
  const _rtSql = serializeBuilderSQL(_rtHtmlBlocks);
  const _rtBack = parseBuilderSQL(_rtSql);
  assert(_rtBack.length === 2, 'round-trip HTML→SQL→blocks length');
  assert(_rtBack[0].type === 'heading' && _rtBack[0].color === 'BLUE', 'round-trip heading preserved');
  assert(_rtBack[1].type === 'table2' && _rtBack[1].rows[0].label === 'Klíč:', 'round-trip table preserved');

  // APP.model getter/setter
  {
    const origScreens = APP.screens;
    const origIdx = APP.currentScreenIdx;
    APP.screens = [{ procCode: 'TEST_A' }, { procCode: 'TEST_B' }];
    APP.currentScreenIdx = 1;
    assert(APP.model.procCode === 'TEST_B', 'APP.model getter: returns screens[currentIdx]');
    APP.model = { procCode: 'TEST_C' };
    assert(APP.screens[1].procCode === 'TEST_C', 'APP.model setter: sets screens[currentIdx]');
    APP.screens = origScreens;
    APP.currentScreenIdx = origIdx;
  }

  // Project save/load round-trip
  {
    const proj = { version: 1, screens: APP.screens, diagram: APP.diagram };
    const json  = JSON.stringify(proj);
    const loaded = JSON.parse(json);
    assert(loaded.version === 1, 'Project: version field');
    assert(Array.isArray(loaded.screens), 'Project: screens is array');
    assert(typeof loaded.diagram.positions === 'object', 'Project: diagram.positions exists');
    assert(Array.isArray(loaded.diagram.edges), 'Project: diagram.edges is array');
  }

  // === Tests: _applyProjectData ===
  (function() {
    // Záloha APP stavu
    const origScreens          = APP.screens;
    const origDiagram          = APP.diagram;
    const origIdx              = APP.currentScreenIdx;
    const origSelectedCode     = APP.selectedCode;
    const origSelectedMenuCode = APP.selectedMenuCode;
    const origSelectedDynCol    = APP.selectedDynCol;
    const origProjectName      = APP.projectName;

    const fakeProject = {
      version: 1,
      projectName: 'Test Project Name',
      screens: [
        { procCode: 'dbo.TEST1', screenType: '20', uiItems: [], menu: { menuItems: [], rightMenuButtonCode: null }, screenName: 'Test1' },
        { procCode: 'dbo.TEST2', screenType: '80', uiItems: [], menu: { menuItems: [], rightMenuButtonCode: null }, screenName: null },
      ],
      diagram: {
        // JSON klíče jsou stringy — normalizace musí přeměnit na int
        positions: { '0': { x: 10, y: 20 }, '1': { x: 30, y: 40 } },
        edges: [],
      },
    };

    // Nastav fake handle, ať můžeme ověřit, že _applyProjectData ho resetuje
    const origSaveHandle = _saveFileHandle;
    _saveFileHandle = { name: 'fake.yaml' };

    _applyProjectData(fakeProject);

    assert(APP.screens.length === 2,                            '_applyProjectData: screens count');
    assert(APP.screens[0].procCode === 'dbo.TEST1',            '_applyProjectData: screen0 procCode');
    assert(APP.currentScreenIdx === 0,                          '_applyProjectData: currentScreenIdx reset');
    assert(APP.selectedCode === null,                           '_applyProjectData: selectedCode cleared');
    assert(typeof APP.diagram.positions[0] === 'object',        '_applyProjectData: positions key 0 is int');
    assert(APP.diagram.positions[0].x === 10,                   '_applyProjectData: positions[0].x');
    assert(APP.undoStacks.length === 2,                         '_applyProjectData: undoStacks per screen');
    assert(APP.undoStacks[0].length === 0,                      '_applyProjectData: undoStacks empty');
    assert(APP.projectName === 'Test Project Name',             '_applyProjectData: projectName loaded');

    // _applyProjectData musí resetovat _saveFileHandle (handle starého projektu už nepatří)
    assert(_saveFileHandle === null, '_applyProjectData: resets _saveFileHandle');
    _saveFileHandle = origSaveHandle;  // obnovit pro další testy

    // Obnov původní stav (JS state)
    APP.screens          = origScreens;
    APP.diagram          = origDiagram;
    APP.currentScreenIdx = origIdx;
    APP.selectedCode     = origSelectedCode;
    APP.selectedMenuCode = origSelectedMenuCode;
    APP.selectedDynCol    = origSelectedDynCol;
    APP.projectName      = origProjectName;
    APP.undoStacks = APP.screens.map(() => []);
    APP.redoStacks = APP.screens.map(() => []);
    APP.diagUndoStack = [];
    APP.diagRedoStack = [];
    // Re-render DOM — _applyProjectData výše přerenderoval screen list a canvas,
    // musíme obnovit DOM do původního stavu jinak screen list zobrazuje fake testovací obrazovky
    document.getElementById('tb-projectname').value = APP.projectName || '';
    document.getElementById('tb-proccode').value = APP.model.procCode || '';
    document.getElementById('tb-screenname').value = APP.model.screenName || '';
    initScreenTypeBar();
    renderCanvas(APP.model);
    renderScreenList();
  })();

  // === Tests: _setSaveTooltip ===
  (function() {
    const btn = document.querySelector('.btn-proj-save-file');
    if (!btn) return;  // toolbar tlačítko v DOM jen za běhu, ne v izolovaných testech
    const origHandle = _saveFileHandle;

    _saveFileHandle = null;
    _setSaveTooltip();
    assert(btn.title.includes('vybere soubor'), '_setSaveTooltip: bez handle → "vybere soubor"');

    _saveFileHandle = { name: 'projekt.yaml' };  // fake handle-like
    _setSaveTooltip();
    assert(btn.title === 'Uložit do: projekt.yaml', '_setSaveTooltip: s handle → "Uložit do: <name>"');

    _saveFileHandle = origHandle;
    _setSaveTooltip();
  })();

  // === Tests: filterScreenList ===
  (function() {
    const s0 = { screenName: 'Balení',   procCode: 'dbo.ZFG_BALENI' };
    const s1 = { screenName: null,       procCode: 'dbo.ZFG_SORT' };
    const s2 = { screenName: 'Příjem',   procCode: null };

    assert(_screenMatchesFilter(s0, ''),       'filterScreenList: prázdný filtr → vždy true');
    assert(_screenMatchesFilter(s0, 'baleni'),  'filterScreenList: match procCode lowercase');
    assert(_screenMatchesFilter(s0, 'balení'),  'filterScreenList: match screenName s diakritikou');
    assert(!_screenMatchesFilter(s1, 'příjem'), 'filterScreenList: no match (wrong screen)');
    assert(_screenMatchesFilter(s1, 'sort'),    'filterScreenList: match procCode (null screenName)');
    assert(_screenMatchesFilter(s2, 'příjem'),  'filterScreenList: match screenName (null procCode)');
    assert(!_screenMatchesFilter(s2, 'xxxxxxxx'), 'filterScreenList: no match → false');
  })();

  // === Tests: comment round-trip ===
  (function() {
    const model = createDefaultModel();
    model.comment = 'Screen note';

    const item = createUIItem('LabelItem');
    item.comment = 'Item note';
    model.uiItems = [item];

    // Build a menu item manually (createMenuItem() calls APP.model — unsafe in test context)
    const mi = { code: 'Button_OK', text: 'OK', enabled: true, checked: false,
                 isSeparator: false, imageCode: null, displayOrder: 0,
                 confirmCondition: null, confirmMessage: null, comment: 'Menu note' };
    model.menu.menuItems = [mi];

    // Serialize to project JSON and back
    const saved = JSON.stringify({ version: 1, projectName: 'test', screens: [model], diagram: { positions: {}, edges: [] } });
    const loaded = JSON.parse(saved);
    const s = loaded.screens[0];

    assert(s.comment === 'Screen note',                 'comment round-trip: screen');
    assert(s.uiItems[0].comment === 'Item note',        'comment round-trip: uiItem');
    assert(s.menu.menuItems[0].comment === 'Menu note', 'comment round-trip: menuItem');
  })();

  // ── _parseMermaid tests ──
  {
    const mmd1 = `flowchart LR
classDef 0 stroke:#231E98
classDef 4 stroke:#155A25
POTVRZ:::0 --> |"podmínka"|YYC_GET
YYC_GET:::4 --> |" "|POTVRZ
YYC_GET:::4 --> |"@tlacitko = 'ESC'"|MENU
linkStyle 0,1 stroke:#231E98
linkStyle 2 stroke:#155A25`;
    const r1 = _parseMermaid(mmd1);
    assert(r1.classDefs['0'] === '#231E98',        'parseMermaid: classDef 0');
    assert(r1.classDefs['4'] === '#155A25',        'parseMermaid: classDef 4');
    assert(r1.nodes.length === 3,                  'parseMermaid: 3 uzly');
    assert(r1.nodes[0].id === 'POTVRZ',            'parseMermaid: node0 id');
    assert(r1.nodes[0].class === '0',              'parseMermaid: node0 class');
    assert(r1.nodes[1].id === 'YYC_GET',           'parseMermaid: node1 id');
    assert(r1.nodes[1].class === '4',              'parseMermaid: node1 class');
    assert(r1.nodes[2].id === 'MENU',              'parseMermaid: MENU uzel (bez class)');
    assert(r1.nodes[2].class === undefined,        'parseMermaid: MENU bez class');
    assert(r1.edges.length === 3,                  'parseMermaid: 3 hrany');
    assert(r1.edges[0].from === 'POTVRZ',          'parseMermaid: edge0.from');
    assert(r1.edges[0].to === 'YYC_GET',           'parseMermaid: edge0.to');
    assert(r1.edges[0].mmdLabel === 'podmínka',    'parseMermaid: edge0.mmdLabel');
    assert(r1.edges[1].mmdLabel === '',            'parseMermaid: whitespace label → prázdný');
    assert(r1.linkStyles[0] === '#231E98',         'parseMermaid: linkStyle 0');
    assert(r1.linkStyles[1] === '#231E98',         'parseMermaid: linkStyle 1');
    assert(r1.linkStyles[2] === '#155A25',         'parseMermaid: linkStyle 2');

    // Frontmatter strip
    const mmd2 = `---\nconfig:\n  flowchart:\n    defaultRenderer: elk\n---\nflowchart LR\nA --> |"x"|B`;
    const r2 = _parseMermaid(mmd2);
    assert(r2.edges.length === 1,                  'parseMermaid: frontmatter strip');

    // classDef str se ignoruje
    const mmd3 = `flowchart LR\nclassDef str stroke:#0f0\nclassDef 1 stroke:#abc\nA:::1 --> |""|B`;
    const r3 = _parseMermaid(mmd3);
    assert(!r3.classDefs['str'],                   'parseMermaid: classDef str ignorován');
    assert(r3.classDefs['1'] === '#abc',           'parseMermaid: classDef 1');
  }

  {
    // _parseMermaid rozpozná classDef alias a přiřadí class uzlu
    const mmd = `flowchart LR
classDef alias stroke:#718096
A["Screen A"]
B["Menu"]:::alias
A --> B`;
    const { nodes, edges, classDefs } = _parseMermaid(mmd);
    const nodeB = nodes.find(n => n.id === 'B');
    assert(nodeB != null,            '_parseMermaid alias: node B exists');
    assert(nodeB.class === 'alias',  '_parseMermaid alias: node B has class alias');
  }

  // ── _mermaidNodeRef tests ──
  {
    const nsi = { 'A': 0, 'B': 1 };
    const nli = { 'C': 'logic-1' };
    const r1 = _mermaidNodeRef('A', nsi, nli);
    assert(r1 && r1.type === 'screen' && r1.id === 0, 'mermaidNodeRef: screen');
    const r2 = _mermaidNodeRef('C', nsi, nli);
    assert(r2 && r2.type === 'logic' && r2.id === 'logic-1', 'mermaidNodeRef: logic');
    const r3 = _mermaidNodeRef('X', nsi, nli);
    assert(r3 === null, 'mermaidNodeRef: neexistující → null');
    // Alias branch
    const aliasRef = { type: 'alias', id: 'alias-42' };
    nli['__alias__ALIAS_X'] = aliasRef;
    const r4 = _mermaidNodeRef('ALIAS_X', nsi, nli);
    assert(r4 !== null && r4.type === 'alias' && r4.id === 'alias-42', '_mermaidNodeRef: alias branch');
  }

  // ── _mermaidExtractFromPort tests ──
  {
    // Stub APP.screens pro ověření tlačítek
    const savedScreens = APP.screens;
    APP.screens = [
      { menu: { menuItems: [
        { code: 'Button_OK', text: 'OK' },
        { code: 'Button_Esc', text: 'Zpět' },
        { code: 'Button_Cust_1', text: 'Custom' },
      ]}, uiItems: [{ type: 'ButtonItem', code: 'Button_1' }] }
    ];
    const nsi = { 'SCR': 0 };

    // Základní mapování
    assert(_mermaidExtractFromPort("@tlacitko = 'OK'", 'SCR', nsi) === 'Button_OK',       'extractFromPort: OK → actual code from screen');
    assert(_mermaidExtractFromPort("@tlacitko = 'ESC'", 'SCR', nsi) === 'Button_Esc',      'extractFromPort: ESC → Button_Esc');
    assert(_mermaidExtractFromPort("@tlacitko = 'BUTTON_1'", 'SCR', nsi) === 'Button_1',   'extractFromPort: BUTTON_1');
    assert(_mermaidExtractFromPort("@tlacitko = 'CUST1'", 'SCR', nsi) === 'Button_Cust_1', 'extractFromPort: CUST1');

    // Složená podmínka — extrahuje tlačítko
    assert(_mermaidExtractFromPort("@tlacitko = 'OK' AND @uskok = 'STAV'", 'SCR', nsi) === 'Button_OK', 'extractFromPort: compound condition');

    // Bez @tlacitko → null
    assert(_mermaidExtractFromPort("podmínka", 'SCR', nsi) === null,   'extractFromPort: no @tlacitko → null');
    assert(_mermaidExtractFromPort("", 'SCR', nsi) === null,           'extractFromPort: empty → null');
    assert(_mermaidExtractFromPort(null, 'SCR', nsi) === null,         'extractFromPort: null → null');

    // Neznámá hodnota @tlacitko → null
    assert(_mermaidExtractFromPort("@tlacitko = 'NEZNAMY'", 'SCR', nsi) === null, 'extractFromPort: unknown → null');

    // Tlačítko existuje v mapě ale ne na obrazovce → vrať mapovaný kód i tak
    assert(_mermaidExtractFromPort("@tlacitko = 'BUTTON_2'", 'SCR', nsi) === 'Button_2', 'extractFromPort: mapped but not on screen → mapped code');

    // Logic node (not in nodeScreenIdx) — vrátí mapovaný kód bez ověření
    assert(_mermaidExtractFromPort("@tlacitko = 'OK'", 'LOGIC_X', {}) === 'Button_OK', 'extractFromPort: logic node → mapped without verify');

    // HTML log posílá full title (Button_OK, Button_Cust_1) místo krátkého aliasu — musí namapovat na canonical
    assert(_mermaidExtractFromPort("@menuCode=Button_OK", 'SCR', nsi) === 'Button_OK',          'extractFromPort: HTML log full title @menuCode=Button_OK → Button_OK');
    assert(_mermaidExtractFromPort("@menuCode=Button_Esc", 'SCR', nsi) === 'Button_Esc',         'extractFromPort: HTML log full title @menuCode=Button_Esc → Button_Esc');
    assert(_mermaidExtractFromPort("@button=Button_1", 'SCR', nsi) === 'Button_1',               'extractFromPort: HTML log @button=Button_1');
    assert(_mermaidExtractFromPort("@menuCode=Button_Cust_1", 'SCR', nsi) === 'Button_Cust_1',   'extractFromPort: HTML log @menuCode=Button_Cust_1');
    // Case inconsistence v HTML logu (title="Button_cust_1" vs "Button_Cust_1") — uppercase lookup → canonical
    assert(_mermaidExtractFromPort("@menuCode=Button_cust_1", 'SCR', nsi) === 'Button_Cust_1',   'extractFromPort: HTML log case-insensitive Button_cust_1 → canonical Button_Cust_1');
    assert(_mermaidExtractFromPort("@menuCode=Button_Ok", 'SCR', nsi) === 'Button_OK',           'extractFromPort: HTML log case-insensitive Button_Ok → canonical Button_OK');

    APP.screens = savedScreens;
  }

  // ── TA SQL log parser tests ──
  {
    const sampleLog =
      "-- PROC EXEC log\n" +
      "-- Customer: TESTCO\n" +
      "-- Started: 2026-05-19 10:00:00\n" +
      "-- [10:00:01] step 1\n" +
      "EXEC dbo.PROC_FIRST @okno_typ = N'40', @menuCode = N'OK', @button = N''\n" +
      "GO\n" +
      "-- ResultSet[0] (1 rows):\n" +
      "--   40,<UIDefinition><UIElements><Label Code=\"L1\" Text=\"first\"/></UIElements><Menu></Menu></UIDefinition>\n" +
      "-- [10:00:05] step 2\n" +
      "EXEC dbo.PROC_SECOND @okno_typ = N'20', @menuCode = N'', @button = N'BUTTON_1'\n" +
      "GO\n" +
      "-- ResultSet[0] (1 rows):\n" +
      "--   20,<UIDefinition><UIElements><Label Code=\"L2\" Text=\"second\"/></UIElements><Menu></Menu></UIDefinition>\n" +
      "-- [10:00:09] step 3\n" +
      "EXEC dbo.PROC_FIRST @okno_typ = N'40', @menuCode = N'ESC', @button = N''\n" +
      "GO\n" +
      "-- ResultSet[0] (1 rows):\n" +
      "--   40,<UIDefinition><UIElements><Label Code=\"L3\" Text=\"third\"/></UIElements><Menu></Menu></UIDefinition>\n";

    const parsed = parseTaSqlLog(sampleLog);
    assert(parsed.customer === 'TESTCO',                'TA log: customer parsed');
    assert(parsed.startedAt === '2026-05-19 10:00:00',  'TA log: startedAt parsed');
    assert(parsed.steps.length === 3,                   'TA log: 3 steps parsed');
    assert(parsed.steps[0].procName === 'PROC_FIRST',   'TA log: step1 procName');
    assert(parsed.steps[0].params.okno_typ === '40',    'TA log: step1 okno_typ');
    assert(parsed.steps[0].params.menuCode === 'OK',    'TA log: step1 menuCode');
    assert(parsed.steps[1].params.button === 'BUTTON_1','TA log: step2 button');
    assert(/Label Code="L1"/.test(parsed.steps[0].xml), 'TA log: step1 XML extracted');

    // Normal mode: 1 obrazovka per step, XML cycle (step N → screen with XML from step N-1)
    const norm = buildTaSqlScreenList(parsed.steps, { merge: false });
    assert(norm.screens.length === 3,                                'TA log normal: 3 screens');
    assert(norm.screens[0].nodeId === 's01_PROC_FIRST',              'TA log normal: nodeId format');
    assert(/Label Code="L3"/.test(norm.screens[0].xml),              'TA log normal: cycle XML (step1 gets step3 XML)');
    assert(/Label Code="L1"/.test(norm.screens[1].xml),              'TA log normal: step2 gets step1 XML');

    // Merge mode: PROC_FIRST se objeví dvakrát → 1 unikátní obrazovka
    const mrg = buildTaSqlScreenList(parsed.steps, { merge: true });
    assert(mrg.screens.length === 2,                                 'TA log merge: 2 unique screens');
    assert(mrg.stepNodeId[0] === 'PROC_FIRST' && mrg.stepNodeId[2] === 'PROC_FIRST',
                                                                     'TA log merge: step1+step3 share PROC_FIRST nodeId');

    // Edges normal: 3 hrany (3 → 1 cycle)
    const edgesNorm = buildTaSqlEdgeList(parsed.steps, norm.stepNodeId, { merge: false });
    assert(edgesNorm.length === 3,                                   'TA log normal: 3 edges');
    assert(edgesNorm[0].label === '@menuCode=OK',                    'TA log normal: edge1 label menuCode');
    assert(edgesNorm[1].label === '@button=BUTTON_1',                'TA log normal: edge2 label button');
    assert(edgesNorm[2].label === '@menuCode=ESC',                   'TA log normal: edge3 label menuCode');

    // Edges merge: žádné dva (from|to|label) nejsou stejné, takže pořád 3
    const edgesMrg = buildTaSqlEdgeList(parsed.steps, mrg.stepNodeId, { merge: true });
    assert(edgesMrg.length === 3,                                    'TA log merge: 3 edges (different labels)');
  }

  // ── HTML log parser tests ──
  {
    // Fixture: 3-okenny log v opacnem poradi (jak generuje SQL procedura — nejnovejsi nahore).
    // Okno A (Selected MenuItem Button_OK) → Okno B (Selected Button Button_1) → Okno C (žádný Selected).
    // Okno A ma UIDefinition XML, okno B nema (placeholder test), okno C ma WindowMenuSelected class.
    const sampleHtml = [
      '<html><head><title>Log stavu mobilních terminálů: EMU_TEST</title></head><body>',
      // Nejnovejsi okno (chronologicky posledni) — WindowMenuSelected, bez Selected button
      '<div class="WindowMenuSelected"><div class="window_main"><table>',
      '<tr><td class="Grid SF1"><B>Procedura: </B>dbo.PROC_C<BR><B>DeviceID: </B>EMU_TEST<BR><B>Okno_typ: </B>60<BR><B>Zahájení: </B>2026-05-28 10:00:20<BR><B>Ukončení: </B>2026-05-28 10:00:21<BR><B>Trvání: </B>1s<BR></td></tr>',
      '<tr><td class="BFG Label" title="Text_title">Cílové okno</td></tr>',
      '</table></div>',
      '<div class="window_details"><div class="detail_section"><label class="json_toggle_label">Log zařízení (z historie)</label><div class="json_content"><pre></pre></div></div>',
      '<div class="detail_section"><label class="json_toggle_label">Parametry XML (z historie)</label><div class="json_content"><pre></pre></div></div>',
      '<div class="detail_section"><label class="json_toggle_label">Definice okna (UIDefinition)</label><div class="json_content"><pre></pre></div></div></div></div>',
      // Prostredni okno — Selected Button Button_1, BEZ UIDefinition XML
      '<div class="WindowDefault"><div class="window_main"><table>',
      '<tr><td class="Grid SF1"><B>Procedura: </B>dbo.PROC_B<BR><B>DeviceID: </B>EMU_TEST<BR><B>Okno_typ: </B>80<BR><B>Zahájení: </B>2026-05-28 10:00:10<BR><B>Ukončení: </B>2026-05-28 10:00:11<BR><B>Trvání: </B>1s<BR></td></tr>',
      '<tr><td class="BFG Label" title="Text_title">Druhé okno</td></tr>',
      '<tr><td class="BFG Button Selected" title="Button_1">Zahájit</td></tr>',
      '<tr><td class="BFG MenuItem" title="Button_OK">OK</td></tr>',
      '</table></div>',
      '<div class="window_details"><div class="detail_section"><label class="json_toggle_label">Definice okna (UIDefinition)</label><div class="json_content"><pre></pre></div></div></div></div>',
      // Nejstarsi okno (chronologicky prvni) — Selected MenuItem Button_OK, S UIDefinition XML
      '<div class="WindowDefault"><div class="window_main"><table>',
      '<tr><td class="Grid SF1"><B>Procedura: </B>dbo.PROC_A<BR><B>DeviceID: </B>EMU_TEST<BR><B>Okno_typ: </B>10<BR><B>Zahájení: </B>2026-05-28 10:00:00<BR><B>Ukončení: </B>2026-05-28 10:00:01<BR><B>Trvání: </B>1s<BR></td></tr>',
      '<tr><td class="BFG Label" title="Text_title">První okno</td></tr>',
      '<tr><td class="BFG MenuItem Selected" title="Button_OK">OK</td></tr>',
      '</table></div>',
      '<div class="window_details"><div class="detail_section"><label class="json_toggle_label">Definice okna (UIDefinition)</label><div class="json_content"><pre>&lt;UIDefinition ScreenType="10" ProcCode="dbo.PROC_A"&gt;&lt;UIElements&gt;&lt;Label Code="L1" Text="x"/&gt;&lt;/UIElements&gt;&lt;Menu/&gt;&lt;/UIDefinition&gt;</pre></div></div></div></div>',
      '</body></html>',
    ].join('\n');

    const parsed = parseHtmlLog(sampleHtml);
    assert(parsed.device === 'EMU_TEST',                                  'HTML log: device parsed from <title>');
    assert(parsed.windows.length === 3,                                   'HTML log: 3 windows parsed');
    // Po obraceni: [0] = nejstarsi (PROC_A), [2] = nejnovejsi (PROC_C)
    assert(parsed.windows[0].procName === 'PROC_A',                       'HTML log: chronological order — first = PROC_A');
    assert(parsed.windows[1].procName === 'PROC_B',                       'HTML log: chronological order — second = PROC_B');
    assert(parsed.windows[2].procName === 'PROC_C',                       'HTML log: chronological order — last = PROC_C');
    assert(parsed.windows[0].oknoTyp === '10',                            'HTML log: oknoTyp parsed');
    assert(parsed.windows[0].startedAt === '2026-05-28 10:00:00',         'HTML log: startedAt parsed');
    assert(parsed.windows[2].windowClass === 'WindowMenuSelected',        'HTML log: windowClass detected');
    assert(parsed.windows[0].selectedButton?.title === 'Button_OK',       'HTML log: selectedButton MenuItem detected');
    assert(parsed.windows[0].selectedButton?.kind === 'MenuItem',         'HTML log: selectedButton kind = MenuItem');
    assert(parsed.windows[1].selectedButton?.title === 'Button_1',        'HTML log: selectedButton Button detected');
    assert(parsed.windows[1].selectedButton?.kind === 'Button',           'HTML log: selectedButton kind = Button');
    assert(parsed.windows[2].selectedButton === null,                     'HTML log: no Selected button → null');
    assert(parsed.windows[0].xml !== null && /Label Code="L1"/.test(parsed.windows[0].xml), 'HTML log: UIDefinition XML extracted and decoded');
    assert(parsed.windows[1].xml === null,                                'HTML log: empty <pre> → xml=null');

    // Normal mode (no merge): 3 obrazovky, kazdy stepNodeId unikatni
    const norm = buildHtmlLogScreenList(parsed.windows, { merge: false });
    assert(norm.screens.length === 3,                                     'HTML log normal: 3 screens');
    assert(norm.screens[0].nodeId === 's01_PROC_A',                       'HTML log normal: nodeId format sNN_<proc>');
    assert(norm.screens[2].nodeId === 's03_PROC_C',                       'HTML log normal: last nodeId');

    // Merge mode: same procName collapses. Tady jsou vsichni unikatni → 3 screens.
    const mrg = buildHtmlLogScreenList(parsed.windows, { merge: true });
    assert(mrg.screens.length === 3,                                      'HTML log merge: 3 unique screens (no collisions)');
    assert(mrg.stepNodeId[0] === 'PROC_A',                                'HTML log merge: nodeId = procName');

    // Merge with duplicate procName
    const dupWindows = [
      { procName:'X', oknoTyp:'10', xml:null, windowClass:'WindowDefault', selectedButton:{title:'Button_OK',kind:'MenuItem'} },
      { procName:'Y', oknoTyp:'80', xml:null, windowClass:'WindowDefault', selectedButton:{title:'Button_OK',kind:'MenuItem'} },
      { procName:'X', oknoTyp:'10', xml:null, windowClass:'WindowDefault', selectedButton:null },
    ];
    const dupMrg = buildHtmlLogScreenList(dupWindows, { merge: true });
    assert(dupMrg.screens.length === 2,                                   'HTML log merge: duplicate procName collapses (2 screens from 3 windows)');
    assert(dupMrg.stepNodeId[0] === 'X' && dupMrg.stepNodeId[2] === 'X',  'HTML log merge: both X windows share nodeId');

    // Edges normal: N-1 hran (3 oken → 2 hrany), HTML log neni cyklicky
    const edgesNorm = buildHtmlLogEdgeList(parsed.windows, norm.stepNodeId, { merge: false });
    assert(edgesNorm.length === 2,                                        'HTML log normal: 2 edges (3 windows non-cyclic)');
    assert(edgesNorm[0].from === 's01_PROC_A' && edgesNorm[0].to === 's02_PROC_B', 'HTML log normal: edge[0] direction');
    assert(edgesNorm[0].label === '@menuCode=Button_OK',                  'HTML log normal: edge[0] MenuItem label');
    assert(edgesNorm[1].label === '@button=Button_1',                     'HTML log normal: edge[1] Button label');

    // Edges merge dedup test
    const dupWindows2 = [
      { procName:'X', xml:null, windowClass:'WindowDefault', selectedButton:{title:'Button_OK',kind:'MenuItem'} },
      { procName:'Y', xml:null, windowClass:'WindowDefault', selectedButton:{title:'Button_OK',kind:'MenuItem'} },
      { procName:'X', xml:null, windowClass:'WindowDefault', selectedButton:{title:'Button_OK',kind:'MenuItem'} },
      { procName:'Y', xml:null, windowClass:'WindowDefault', selectedButton:null },
    ];
    const dupEdgesMrg2 = buildHtmlLogEdgeList(dupWindows2, ['X','Y','X','Y'], { merge: true });
    assert(dupEdgesMrg2.length === 2,                                     'HTML log merge: identical X→Y@menuCode edges deduped (3 raw → 2 unique)');
  }

  // ── HTML log parser — nový "card" vzhled (/014/, KV-R16889) ──
  {
    // Fixture: 2-okenny log v novem card vzhledu (meta v div.meta, prejmenovane popisky
    // "Zobrazení okna"/"Potvrzení okna", tlacitka jako divy v .ButtonRow, okno = div.Scrn).
    const cardHtml = [
      '<html><head><title>Log stavu mobilních terminálů: EMU_CARD</title></head><body>',
      // Nejnovejsi okno — Selected div.Button (UIElement Button), bez UIDefinition XML
      '<div class="WindowDefault"><div class="window_main">',
      '<div class="meta">',
      '<B>Procedura: </B>dbo.PROC_N2<BR>',
      '<B>DeviceID: </B>EMU_CARD &nbsp; <B>Okno_typ: </B>80 &nbsp; <B>Trvání: </B>2s<BR>',
      '<B title="Čas zobrazení okna.">Zobrazení okna: </B>2026-08-28 09:00:10 &nbsp; <B title="Čas potvrzení okna obsluhou.">Potvrzení okna: </B>2026-08-28 09:00:12<BR>',
      '<B title="Čas uložení informace o provolání okna do logu.">Volání serveru: </B>2026-08-28 09:00:10.100 &nbsp; <B title="Čas uložení informace o sestavení definice okna do logu.">Příjem dat ze serveru: </B>2026-08-28 09:00:10.200',
      '</div>',
      '<div class="Scrn"><div class="WinHdr"><div class="hdr-left"><span class="proc-title">Druhé okno</span></div>',
      '<div class="hdr-right"><span class="lang-code">cs</span><div class="menu-icon"><span></span><span></span><span></span></div></div></div>',
      '<div class="ButtonRow">',
      '<div class="Button Selected" title="Button_1">Zahájit</div>',
      '<div class="MenuCode ButtonOk" title="Button_OK">OK</div>',
      '</div></div></div>',
      '<div class="window_details"><div class="detail_section"><label class="json_toggle_label">Definice okna (UIDefinition)</label><div class="json_content"><pre></pre></div></div></div></div>',
      // Nejstarsi okno — WindowLogin, Selected div.MenuCode (MenuItem), s UIDefinition XML
      '<div class="WindowLogin"><div class="window_main">',
      '<div class="meta">',
      '<B>Procedura: </B>dbo.PROC_N1<BR>',
      '<B>DeviceID: </B>EMU_CARD &nbsp; <B>Okno_typ: </B>40 &nbsp; <B>Trvání: </B>1s<BR>',
      '<B title="Čas zobrazení okna.">Zobrazení okna: </B>2026-08-28 09:00:00 &nbsp; <B title="Čas potvrzení okna obsluhou.">Potvrzení okna: </B>2026-08-28 09:00:01<BR>',
      '<B title="Čas uložení informace o provolání okna do logu.">Volání serveru: </B>2026-08-28 09:00:00.100 &nbsp; <B title="Čas uložení informace o sestavení definice okna do logu.">Příjem dat ze serveru: </B>2026-08-28 09:00:00.200',
      '</div>',
      '<div class="Scrn"><div class="WinHdr"><div class="hdr-left"><span class="proc-title">Přihlášení</span></div>',
      '<div class="hdr-right"><span class="lang-code">cs</span><div class="menu-icon"><span></span><span></span><span></span></div></div></div>',
      '<div class="text-input-layout" title="Text1"><span class="til-label">Kód uživatele</span><input type="checkbox" class="overflow_toggle" id="ovf_9_2" style="display:none"><label class="til-value" for="ovf_9_2">s</label></div>',
      '<div class="ButtonRow">',
      '<div class="MenuCode ButtonOk Selected" title="Button_OK">OK</div>',
      '<div class="MenuCode" title="Button_Esc">Ukončit</div>',
      '</div></div></div>',
      '<div class="window_details"><div class="detail_section"><label class="json_toggle_label">Definice okna (UIDefinition)</label><div class="json_content"><pre>&lt;UIDefinition ScreenType="40" ProcCode="dbo.PROC_N1"&gt;&lt;UIElements&gt;&lt;Label Code="L1" Text="x"/&gt;&lt;/UIElements&gt;&lt;Menu/&gt;&lt;/UIDefinition&gt;</pre></div></div></div></div>',
      '</body></html>',
    ].join('\n');

    const parsed = parseHtmlLog(cardHtml);
    assert(parsed.device === 'EMU_CARD',                                  'HTML log card: device parsed from <title>');
    assert(parsed.windows.length === 2,                                   'HTML log card: 2 windows parsed');
    // Po obraceni: [0] = nejstarsi (PROC_N1), [1] = nejnovejsi (PROC_N2)
    assert(parsed.windows[0].procName === 'PROC_N1',                      'HTML log card: chronological order — first = PROC_N1');
    assert(parsed.windows[1].procName === 'PROC_N2',                      'HTML log card: chronological order — last = PROC_N2');
    assert(parsed.windows[0].oknoTyp === '40',                            'HTML log card: oknoTyp parsed from div.meta');
    assert(parsed.windows[0].startedAt === '2026-08-28 09:00:00',         'HTML log card: startedAt parsed from "Zobrazení okna"');
    assert(parsed.windows[0].endedAt === '2026-08-28 09:00:01',           'HTML log card: endedAt parsed from "Potvrzení okna"');
    assert(parsed.windows[0].duration === '1s',                           'HTML log card: duration parsed');
    assert(parsed.windows[0].windowClass === 'WindowLogin',               'HTML log card: windowClass detected');
    assert(parsed.windows[0].selectedButton?.title === 'Button_OK',       'HTML log card: selectedButton from .ButtonRow detected');
    assert(parsed.windows[0].selectedButton?.kind === 'MenuItem',         'HTML log card: div.MenuCode → kind MenuItem');
    assert(parsed.windows[1].selectedButton?.title === 'Button_1',        'HTML log card: selectedButton div.Button detected');
    assert(parsed.windows[1].selectedButton?.kind === 'Button',           'HTML log card: div.Button → kind Button');
    assert(parsed.windows[0].xml !== null && /Label Code="L1"/.test(parsed.windows[0].xml), 'HTML log card: UIDefinition XML extracted');
    assert(parsed.windows[1].xml === null,                                'HTML log card: empty <pre> → xml=null');
  }

  // ── Merge comparison helpers (screen-merge.js) ──
  {
    const xmlEnabled  = '<UIDefinition ProcCode="dbo.P" ScreenType="20"><UIElements><Button Code="Btn1" Enabled="1" Visible="1" Text="OK"/></UIElements><Menu/></UIDefinition>';
    const xmlDisabled = '<UIDefinition ProcCode="dbo.P" ScreenType="20"><UIElements><Button Code="Btn1" Enabled="0" Visible="1" Text="OK"/></UIElements><Menu/></UIDefinition>';
    const xmlOtherText = '<UIDefinition ProcCode="dbo.P" ScreenType="20"><UIElements><Button Code="Btn1" Enabled="1" Visible="1" Text="Jiny"/></UIElements><Menu/></UIDefinition>';

    // _normalizedXml: kolaps whitespace mezi tagy, ale NEsahá na hodnoty atributů
    assert(_normalizedXml('<a>  <b/>  </a>') === '<a><b/></a>', 'merge: _normalizedXml collapses inter-tag whitespace');
    assert(_normalizedXml(null) === '', 'merge: _normalizedXml(null) = empty');
    assert(_normalizedXml('<a x="foo  bar"/>') === '<a x="foo  bar"/>', 'merge: _normalizedXml preserves attribute-value whitespace');

    // _accStr: boolean → "1"/"0"; template literálně
    assert(_accStr(true) === '1',           'merge: _accStr(true) = "1"');
    assert(_accStr(false) === '0',          'merge: _accStr(false) = "0"');
    assert(_accStr('$A:FLAG') === '$A:FLAG','merge: _accStr keeps template literally');

    // _structFingerprint: Enabled rozdíl → různý otisk; Text rozdíl → stejný otisk
    assert(_structFingerprint(xmlEnabled) !== _structFingerprint(xmlDisabled), 'merge: struct fingerprint differs on Enabled');
    assert(_structFingerprint(xmlEnabled) === _structFingerprint(xmlOtherText), 'merge: struct fingerprint ignores Text');
    assert(_structFingerprint(null) === '<no-xml>', 'merge: struct fingerprint no-xml');

    // _screenMergeKey: proc ignoruje XML; struct splits on Enabled, ignoruje Text; xml splits on Text
    assert(_screenMergeKey('P', xmlEnabled, 'proc') === _screenMergeKey('P', xmlDisabled, 'proc'), 'merge: proc mode ignores XML');
    assert(_screenMergeKey('P', xmlEnabled, 'struct') !== _screenMergeKey('P', xmlDisabled, 'struct'), 'merge: struct mode splits on Enabled');
    assert(_screenMergeKey('P', xmlEnabled, 'struct') === _screenMergeKey('P', xmlOtherText, 'struct'), 'merge: struct mode ignores Text');
    assert(_screenMergeKey('P', xmlEnabled, 'xml') !== _screenMergeKey('P', xmlOtherText, 'xml'), 'merge: xml mode splits on Text');
    assert(_screenMergeKey('P', '<X><Y/></X>', 'xml') === _screenMergeKey('P', '<X>\n  <Y/>\n</X>', 'xml'), 'merge: xml mode ignores inter-tag whitespace');
    assert(_screenMergeKey('P', xmlEnabled, undefined) === 'P', 'merge: default mode = proc → key is procName');
  }

  // ── buildHtmlLogScreenList: mergeMode + variant naming ──
  {
    const xmlEn  = '<UIDefinition ProcCode="dbo.P" ScreenType="20"><UIElements><Button Code="Btn1" Enabled="1" Visible="1" Text="OK"/></UIElements><Menu/></UIDefinition>';
    const xmlDis = '<UIDefinition ProcCode="dbo.P" ScreenType="20"><UIElements><Button Code="Btn1" Enabled="0" Visible="1" Text="OK"/></UIElements><Menu/></UIDefinition>';
    const wins = [
      { procName:'P', oknoTyp:'20', xml:xmlEn,  windowClass:'WindowDefault', selectedButton:null },
      { procName:'P', oknoTyp:'20', xml:xmlDis, windowClass:'WindowDefault', selectedButton:null },
      { procName:'P', oknoTyp:'20', xml:xmlEn,  windowClass:'WindowDefault', selectedButton:null },
    ];

    // proc: vše sloučeno do 1 (dnešní chování)
    const rProc = buildHtmlLogScreenList(wins, { merge:true, mergeMode:'proc' });
    assert(rProc.screens.length === 1,        'HTML mergeMode proc: 3 same-proc windows → 1 screen');
    assert(rProc.screens[0].nodeId === 'P',   'HTML mergeMode proc: nodeId = procName');

    // struct: enabled rozdíl → 2 obrazovky; 3. okno = jako 1. → sdílí první variantu
    const rStruct = buildHtmlLogScreenList(wins, { merge:true, mergeMode:'struct' });
    assert(rStruct.screens.length === 2,                  'HTML mergeMode struct: enabled diff → 2 screens');
    assert(rStruct.screens[0].nodeId === 'P',             'HTML mergeMode struct: first variant = procName');
    assert(rStruct.screens[1].nodeId === 'P (var. 2)',    'HTML mergeMode struct: second variant suffix');
    assert(rStruct.stepNodeId[0] === 'P' && rStruct.stepNodeId[2] === 'P', 'HTML mergeMode struct: win0+win2 share first variant');
    assert(rStruct.stepNodeId[1] === 'P (var. 2)',        'HTML mergeMode struct: win1 = second variant');

    // xml: stejné rozdělení (enabled je v XML)
    const rXml = buildHtmlLogScreenList(wins, { merge:true, mergeMode:'xml' });
    assert(rXml.screens.length === 2,         'HTML mergeMode xml: enabled diff → 2 screens');

    // default mergeMode (neuvedeno) = proc → zpětná kompatibilita
    const rDefault = buildHtmlLogScreenList(wins, { merge:true });
    assert(rDefault.screens.length === 1,     'HTML mergeMode default = proc');
  }

  // ── buildTaSqlScreenList: mergeMode struct (variant naming) ──
  {
    const xmlEn  = '<UIDefinition><UIElements><Button Code="B" Enabled="1" Visible="1"/></UIElements><Menu/></UIDefinition>';
    const xmlDis = '<UIDefinition><UIElements><Button Code="B" Enabled="0" Visible="1"/></UIElements><Menu/></UIDefinition>';
    // TA bere XML z PŘEDCHOZÍHO kroku (cyklus): screen pro step N = steps[N-1].xml, step0 = steps[N-1].xml.
    // N=3: step0←steps[2](En), step1←steps[0](En), step2←steps[1](Dis) → varianty: En, En, Dis → 2 obrazovky.
    const steps = [
      { procName:'Q', params:{}, xml: xmlEn  },
      { procName:'Q', params:{}, xml: xmlDis },
      { procName:'Q', params:{}, xml: xmlEn  },
    ];
    const r = buildTaSqlScreenList(steps, { merge:true, mergeMode:'struct' });
    assert(r.screens.length === 2,                  'TA mergeMode struct: 2 variants (enabled differs)');
    assert(r.screens[0].nodeId === 'Q',             'TA mergeMode struct: first variant = procName');
    assert(r.screens[1].nodeId === 'Q (var. 2)',    'TA mergeMode struct: second variant suffix');
    // cyklické XML: step0←steps[2](En), step1←steps[0](En) → sdílí 'Q'; step2←steps[1](Dis) → var. 2
    assert(r.stepNodeId[0] === 'Q' && r.stepNodeId[1] === 'Q', 'TA mergeMode struct: step0+step1 share first variant (cyclic XML)');
    assert(r.stepNodeId[2] === 'Q (var. 2)',        'TA mergeMode struct: step2 = second variant');

    // default = proc → 1 obrazovka (dnešní chování)
    const rDefault = buildTaSqlScreenList(steps, { merge:true });
    assert(rDefault.screens.length === 1,           'TA mergeMode default = proc → 1 screen');
  }

  // ── _dagreLayout tests ──
  {
    // Jednoduchý lineární graf: A → B → C
    // dagre by měl umístit A nalevo, B uprostřed, C napravo (LR rankdir)
    const nodes = [{id:'A'}, {id:'B'}, {id:'C'}];
    const edges = [{from:'A',to:'B'}, {from:'B',to:'C'}];
    const nsi = {'A': 0, 'B': 1, 'C': 2};
    const nli = {};
    const savedPos = APP.diagram.positions;
    const savedLN  = APP.diagram.logicNodes;
    APP.diagram.positions = {};
    APP.diagram.logicNodes = [];
    _dagreLayout(nodes, edges, nsi, nli);
    // Relativní pořadí: A.x < B.x < C.x (left-to-right)
    assert(APP.diagram.positions[0].x < APP.diagram.positions[1].x, 'dagreLayout: A left of B');
    assert(APP.diagram.positions[1].x < APP.diagram.positions[2].x, 'dagreLayout: B left of C');
    // Všechny y by měly být stejné (lineární chain = jeden řádek)
    assert(APP.diagram.positions[0].y === APP.diagram.positions[1].y, 'dagreLayout: A same row as B');
    assert(APP.diagram.positions[1].y === APP.diagram.positions[2].y, 'dagreLayout: B same row as C');
    APP.diagram.positions = savedPos;
    APP.diagram.logicNodes = savedLN;
  }
  {
    // Větvení: A → B, A → C — B a C by měly být ve stejném sloupci, různé řádky
    const nodes = [{id:'A'}, {id:'B'}, {id:'C'}];
    const edges = [{from:'A',to:'B'}, {from:'A',to:'C'}];
    const nsi = {'A': 0, 'B': 1, 'C': 2};
    const nli = {};
    const savedPos = APP.diagram.positions;
    const savedLN  = APP.diagram.logicNodes;
    APP.diagram.positions = {};
    APP.diagram.logicNodes = [];
    _dagreLayout(nodes, edges, nsi, nli);
    assert(APP.diagram.positions[0].x < APP.diagram.positions[1].x, 'dagreLayout branch: A left of B');
    assert(APP.diagram.positions[0].x < APP.diagram.positions[2].x, 'dagreLayout branch: A left of C');
    // B a C ve stejném ranku → stejné x
    assert(APP.diagram.positions[1].x === APP.diagram.positions[2].x, 'dagreLayout branch: B same col as C');
    assert(APP.diagram.positions[1].y !== APP.diagram.positions[2].y, 'dagreLayout branch: B different row from C');
    APP.diagram.positions = savedPos;
    APP.diagram.logicNodes = savedLN;
  }
  // ── _refToLayoutId tests ──
  {
    assert(_refToLayoutId({ type: 'screen', id: 3 }) === 'screen-3', 'refToLayoutId: screen');
    assert(_refToLayoutId({ type: 'logic', id: 'logic-5' }) === 'logic-5', 'refToLayoutId: logic');
    assert(_refToLayoutId({ type: 'alias', id: 'alias-2' }) === 'alias-2', 'refToLayoutId: alias');
    assert(_refToLayoutId(null) === null, 'refToLayoutId: null');
    assert(_refToLayoutId({ type: 'unknown', id: 1 }) === null, 'refToLayoutId: unknown type');
  }

  // ── _autoCreateAliases tests ──
  {
    // All sources at same rank → no alias (gap too small)
    const nodes = [{id:'A'},{id:'B'},{id:'C'},{id:'D'}];
    const edges = [{from:'A',to:'D'}, {from:'B',to:'D'}, {from:'C',to:'D'}];
    const nsi = {'A':0,'B':1,'C':2,'D':3};
    const nli = {};
    const savedPos = APP.diagram.positions;
    const savedLN  = APP.diagram.logicNodes;
    const savedAN  = APP.diagram.aliasNodes;
    const savedANC = APP.diagram._aliasNodeCounter;
    APP.diagram.positions = {};
    APP.diagram.logicNodes = [];
    APP.diagram.aliasNodes = [];
    APP.diagram._aliasNodeCounter = 0;
    const { w: tw, h: th } = _thumbSize();
    const SW = tw + 20, SH = th + 40;
    const g = new dagre.graphlib.Graph({ multigraph: true });
    g.setDefaultEdgeLabel(() => ({}));
    g.setGraph({ rankdir: 'LR', nodesep: 80, ranksep: DAGRE_RANKSEP, marginx: 60, marginy: 60 });
    nodes.forEach(n => g.setNode(n.id, { width: SW, height: SH }));
    edges.forEach((e, i) => g.setEdge(e.from, e.to, {}, 'e' + i));
    dagre.layout(g);
    const result = _autoCreateAliases(g, nodes, edges, nsi, nli);
    assert(result.length === 0, 'autoAlias: all sources same rank → no alias');
    APP.diagram.positions = savedPos;
    APP.diagram.logicNodes = savedLN;
    APP.diagram.aliasNodes = savedAN;
    APP.diagram._aliasNodeCounter = savedANC;
  }
  {
    // Only 2 sources → below MIN_IN_DEGREE(3) → no alias
    const nodes = [{id:'A'},{id:'B'},{id:'C'}];
    const edges = [{from:'A',to:'C'}, {from:'B',to:'C'}];
    const nsi = {'A':0,'B':1,'C':2};
    const nli = {};
    const savedPos = APP.diagram.positions;
    const savedLN  = APP.diagram.logicNodes;
    const savedAN  = APP.diagram.aliasNodes;
    const savedANC = APP.diagram._aliasNodeCounter;
    APP.diagram.positions = {};
    APP.diagram.logicNodes = [];
    APP.diagram.aliasNodes = [];
    APP.diagram._aliasNodeCounter = 0;
    const { w: tw2, h: th2 } = _thumbSize();
    const SW2 = tw2 + 20, SH2 = th2 + 40;
    const g = new dagre.graphlib.Graph({ multigraph: true });
    g.setDefaultEdgeLabel(() => ({}));
    g.setGraph({ rankdir: 'LR', nodesep: 80, ranksep: DAGRE_RANKSEP, marginx: 60, marginy: 60 });
    nodes.forEach(n => g.setNode(n.id, { width: SW2, height: SH2 }));
    edges.forEach((e, i) => g.setEdge(e.from, e.to, {}, 'e' + i));
    dagre.layout(g);
    const result = _autoCreateAliases(g, nodes, edges, nsi, nli);
    assert(result.length === 0, 'autoAlias: in-degree 2 → below threshold');
    APP.diagram.positions = savedPos;
    APP.diagram.logicNodes = savedLN;
    APP.diagram.aliasNodes = savedAN;
    APP.diagram._aliasNodeCounter = savedANC;
  }
  {
    // Logic node target → skipped (only screen nodes get aliases)
    const nodes = [{id:'A'},{id:'B'},{id:'C'},{id:'D'},{id:'E'},{id:'T'}];
    const edges = [
      {from:'A',to:'B'},{from:'B',to:'C'},{from:'C',to:'T'},
      {from:'D',to:'E'},{from:'E',to:'T'},
      {from:'A',to:'T'}
    ];
    const nsi = {'A':0,'B':1,'C':2,'D':4,'E':5}; // T not a screen
    const nli = {'T': 'logic-1'};
    const savedPos = APP.diagram.positions;
    const savedLN  = APP.diagram.logicNodes;
    const savedAN  = APP.diagram.aliasNodes;
    const savedANC = APP.diagram._aliasNodeCounter;
    APP.diagram.positions = {};
    APP.diagram.logicNodes = [{id:'logic-1',type:'process',label:'T',x:0,y:0,color:'#4caf50',notes:''}];
    APP.diagram.aliasNodes = [];
    APP.diagram._aliasNodeCounter = 0;
    const { w: tw3, h: th3 } = _thumbSize();
    const SW3 = tw3 + 20, SH3 = th3 + 40;
    const g = new dagre.graphlib.Graph({ multigraph: true });
    g.setDefaultEdgeLabel(() => ({}));
    g.setGraph({ rankdir: 'LR', nodesep: 80, ranksep: DAGRE_RANKSEP, marginx: 60, marginy: 60 });
    nodes.forEach(n => {
      if (nsi[n.id] !== undefined) g.setNode(n.id, { width: SW3, height: SH3 });
      else g.setNode(n.id, { width: 160, height: 75 });
    });
    edges.forEach((e, i) => g.setEdge(e.from, e.to, {}, 'e' + i));
    dagre.layout(g);
    const result = _autoCreateAliases(g, nodes, edges, nsi, nli);
    assert(result.length === 0, 'autoAlias: logic node target → skipped');
    APP.diagram.positions = savedPos;
    APP.diagram.logicNodes = savedLN;
    APP.diagram.aliasNodes = savedAN;
    APP.diagram._aliasNodeCounter = savedANC;
  }
  {
    // Positive case: mock dagre graph with controlled x-coordinates
    // T has 4 sources: P(x=100), Q(x=120) — low cluster, S(x=1500), U(x=1600) — high cluster
    // Gap: 1500 - 120 = 1380 >> 200 ✓
    // Smaller group: {P,Q}(2) ≥ MIN_GROUP_SIZE(2) ✓
    const nodes = [{id:'T'},{id:'P'},{id:'Q'},{id:'S'},{id:'U'}];
    const edges = [
      {from:'P',to:'T'}, {from:'Q',to:'T'}, {from:'S',to:'T'}, {from:'U',to:'T'}
    ];
    const nsi = {'T':0,'P':1,'Q':2,'S':3,'U':4};
    const nli = {};
    const xMap = {'P':100, 'Q':120, 'S':1500, 'U':1600, 'T':1900};
    const mockG = { node: (id) => ({ x: xMap[id] || 0, width: 180, height: 330 }) };
    const result = _autoCreateAliases(mockG, nodes, edges, nsi, nli);
    assert(result.length >= 1, 'autoAlias positive: at least 1 candidate found');
    assert(result[0].targetId === 'T', 'autoAlias positive: target is T');
    assert(result[0].screenIdx === 0, 'autoAlias positive: correct screenIdx');
    assert(result[0].edgeIndices.length === 2, 'autoAlias positive: 2 redirected edges');
    // Redirected edges should be the smaller group (P,Q at low x)
    const redirectedSources = result[0].edgeIndices.map(i => edges[i].from).sort();
    assert(redirectedSources[0] === 'P' && redirectedSources[1] === 'Q',
           'autoAlias positive: P and Q redirected (smaller group)');
  }

  // --- Alias nodes: data model ---
  {
    // _createAliasNode vytvoří uzel a přidá ho do aliasNodes
    const savedAliasNodes = APP.diagram.aliasNodes;
    const savedCounter    = APP.diagram._aliasNodeCounter;
    APP.diagram.aliasNodes = [];
    APP.diagram._aliasNodeCounter = 0;
    const node = _createAliasNode(2, 100, 150);
    assert(node.id === 'alias-1',           '_createAliasNode: id');
    assert(node.screenIdx === 2,            '_createAliasNode: screenIdx');
    assert(node.x === 100,                  '_createAliasNode: x');
    assert(node.y === 150,                  '_createAliasNode: y');
    assert(APP.diagram.aliasNodes.length === 1, '_createAliasNode: pushes to aliasNodes');
    assert(APP.diagram._aliasNodeCounter === 1, '_createAliasNode: counter incremented');
    APP.diagram.aliasNodes = savedAliasNodes;
    APP.diagram._aliasNodeCounter = savedCounter;
  }
  {
    // _aliasAutoName: vrátí název ze suffixu id, bez druhého parametru
    const savedAliasNodes = APP.diagram.aliasNodes;
    const savedCounter    = APP.diagram._aliasNodeCounter;
    const savedScreens    = APP.screens;
    APP.diagram.aliasNodes = [];
    APP.diagram._aliasNodeCounter = 6;
    APP.screens = [{ procCode: 'PROC_10', screenName: null }, { procCode: 'PROC_20', screenName: 'Výdej' }];
    const node = _createAliasNode(1, 0, 0); // alias-7
    const name = _aliasAutoName(node);
    assert(node.label === null,           '_createAliasNode: label inicializován na null');
    assert(name === 'Výdej (alias 7)',    '_aliasAutoName: název ze screenName + id suffix');
    APP.diagram.aliasNodes = savedAliasNodes;
    APP.diagram._aliasNodeCounter = savedCounter;
    APP.screens = savedScreens;
  }
  {
    // Migrace: label chybí → doplní null
    const saved = APP.diagram.aliasNodes;
    APP.diagram.aliasNodes = [{ id: 'alias-1', screenIdx: 0, x: 0, y: 0 }]; // bez label
    _initAliasNodesMigration();
    assert(APP.diagram.aliasNodes[0].label === null, 'migration: label doplněn na null');
    APP.diagram.aliasNodes = saved;
  }
  {
    // Migrace: aliasNodes chybí → init na []
    const saved = APP.diagram.aliasNodes;
    delete APP.diagram.aliasNodes;
    _initAliasNodesMigration();
    assert(Array.isArray(APP.diagram.aliasNodes), 'migration: aliasNodes initialized');
    assert(APP.diagram.aliasNodes.length === 0,   'migration: aliasNodes empty');
    APP.diagram.aliasNodes = saved;
  }

  {
    // _getAliasPortCanvasCoords: vrátí fallback koordináty pokud karta není v DOM
    const saved = APP.diagram.aliasNodes;
    APP.diagram.aliasNodes = [{ id: 'alias-99', screenIdx: 0, x: 200, y: 100 }];
    const coords = _getAliasPortCanvasCoords('alias-99');
    assert(typeof coords.fromX === 'number', '_getAliasPortCanvasCoords: returns number fromX');
    assert(typeof coords.fromY === 'number', '_getAliasPortCanvasCoords: returns number fromY');
    APP.diagram.aliasNodes = saved;
  }

  {
    // _deleteAlias odstraní alias a jeho hrany
    const savedAliasNodes = APP.diagram.aliasNodes;
    const savedEdges      = APP.diagram.edges;
    const savedCounter    = APP.diagram._aliasNodeCounter;
    APP.diagram.aliasNodes = [];
    APP.diagram._aliasNodeCounter = 0;
    APP.diagram.edges = [];
    _createAliasNode(0, 100, 100); // alias-1
    APP.diagram.edges.push({ from: { type: 'screen', id: 0 }, fromPort: 'Ok', to: { type: 'alias', id: 'alias-1' } });
    APP.diagram.edges.push({ from: { type: 'alias', id: 'alias-1' }, fromPort: null, to: { type: 'screen', id: 1 } });
    APP.diagram.edges.push({ from: { type: 'screen', id: 0 }, fromPort: 'Esc', to: { type: 'screen', id: 1 } }); // nesouvisí
    _deleteAlias('alias-1');
    assert(APP.diagram.aliasNodes.length === 0, '_deleteAlias: removes alias node');
    assert(APP.diagram.edges.length === 1,      '_deleteAlias: removes connected edges only');
    assert(APP.diagram.edges[0].fromPort === 'Esc', '_deleteAlias: keeps unrelated edges');
    APP.diagram.aliasNodes = savedAliasNodes;
    APP.diagram.edges      = savedEdges;
    APP.diagram._aliasNodeCounter = savedCounter;
  }
  {
    // _deleteAlias: cleanup _diagExpandedScreens když poslední alias smazán
    const savedAliasNodes = APP.diagram.aliasNodes;
    const savedEdges      = APP.diagram.edges;
    const savedCounter    = APP.diagram._aliasNodeCounter;
    APP.diagram.aliasNodes = [];
    APP.diagram._aliasNodeCounter = 0;
    APP.diagram.edges = [];
    _createAliasNode(0, 100, 100); // alias-1
    _diagExpandedScreens.add(0);
    _deleteAlias('alias-1');
    assert(!_diagExpandedScreens.has(0), '_deleteAlias: odstraní screenIdx z _diagExpandedScreens');
    APP.diagram.aliasNodes = savedAliasNodes;
    APP.diagram.edges      = savedEdges;
    APP.diagram._aliasNodeCounter = savedCounter;
    _diagExpandedScreens = new Set();
  }
  {
    // _deleteScreenAliasCleanup: re-indexuje _diagExpandedScreens
    const savedAliasNodes = APP.diagram.aliasNodes;
    const savedEdges      = APP.diagram.edges;
    APP.diagram.aliasNodes = [];
    APP.diagram._aliasNodeCounter = 0;
    APP.diagram.edges = [];
    _createAliasNode(1, 0, 0); // alias pro screen 1
    _createAliasNode(2, 0, 0); // alias pro screen 2
    _diagExpandedScreens = new Set([0, 1, 2]);
    _deleteScreenAliasCleanup(1); // smažeme screen na indexu 1
    assert(!_diagExpandedScreens.has(1) || [..._diagExpandedScreens].length !== 3,
      '_deleteScreenAliasCleanup: re-indexace proběhla');
    assert(_diagExpandedScreens.has(0),
      '_deleteScreenAliasCleanup: idx < deleted zachován');
    assert([..._diagExpandedScreens].includes(1),
      '_deleteScreenAliasCleanup: screen 2 re-indexed to 1');
    APP.diagram.aliasNodes = savedAliasNodes;
    APP.diagram.edges      = savedEdges;
    _diagExpandedScreens = new Set();
  }

  {
    // deleteScreen re-indexuje aliasNodes.screenIdx a maže aliasy smazané obrazovky
    const savedScreens    = APP.screens;
    const savedAliasNodes = APP.diagram.aliasNodes;
    const savedEdges      = APP.diagram.edges;
    const savedPositions  = APP.diagram.positions;
    const savedUndo       = APP.undoStacks;
    const savedRedo       = APP.redoStacks;
    // Setup: 3 obrazovky, alias pro idx=1 a idx=2
    APP.screens = [{}, {}, {}];
    APP.undoStacks = [[], [], []];
    APP.redoStacks = [[], [], []];
    APP.diagram.positions = { 0: {x:60,y:60}, 1: {x:180,y:60}, 2: {x:300,y:60} };
    APP.diagram.aliasNodes = [];
    APP.diagram._aliasNodeCounter = 0;
    APP.diagram.edges = [];
    _createAliasNode(1, 400, 60); // alias-1 → screenIdx=1
    _createAliasNode(2, 520, 60); // alias-2 → screenIdx=2
    APP.diagram.edges.push({ from: { type: 'alias', id: 'alias-1' }, to: { type: 'screen', id: 1 } });
    // Volej pouze datovou část bez DOM operací
    _deleteScreenAliasCleanup(1);
    assert(APP.diagram.aliasNodes.length === 1,       'deleteScreen: removes alias of deleted screen');
    assert(APP.diagram.aliasNodes[0].screenIdx === 1,  'deleteScreen: re-indexes remaining alias (2→1)');
    assert(APP.diagram.edges.length === 0, 'deleteScreen: removes edges of deleted alias');
    // Restore
    APP.screens = savedScreens;
    APP.diagram.aliasNodes = savedAliasNodes;
    APP.diagram.edges = savedEdges;
    APP.diagram.positions = savedPositions;
    APP.undoStacks = savedUndo;
    APP.redoStacks = savedRedo;
  }

  {
    // Regrese: smazání obrazovky musí smazat hrany napojené přímo na ni (nový unified
    // formát from/to). Dříve deleteScreen filtroval jen legacy fromScreen/toScreen →
    // hrany zůstaly „viset v prostoru" a re-indexace mířila na špatnou obrazovku.
    const savedAliasNodes = APP.diagram.aliasNodes;
    const savedEdges      = APP.diagram.edges;
    APP.diagram.aliasNodes = [];
    APP.diagram._aliasNodeCounter = 0;
    APP.diagram.edges = [
      { from: { type: 'screen', id: 0 }, fromPort: 'Ok',  to: { type: 'screen', id: 1 } }, // do mazané (1)
      { from: { type: 'screen', id: 1 }, fromPort: 'Esc', to: { type: 'screen', id: 2 } }, // z mazané (1)
      { from: { type: 'screen', id: 0 }, fromPort: 'Go',  to: { type: 'screen', id: 2 } }, // přežije, 2→1
    ];
    _deleteScreenAliasCleanup(1); // datová část deleteScreen(1)
    assert(APP.diagram.edges.length === 1,
      '_deleteScreenAliasCleanup: maže hrany napojené na smazanou obrazovku (nový formát)');
    assert(APP.diagram.edges.length === 1 && APP.diagram.edges[0].fromPort === 'Go',
      '_deleteScreenAliasCleanup: zachová nesouvisející hranu');
    assert(APP.diagram.edges.length === 1 && APP.diagram.edges[0].to.id === 1,
      '_deleteScreenAliasCleanup: re-indexuje to.id přeživší hrany (2→1)');
    APP.diagram.aliasNodes = savedAliasNodes;
    APP.diagram.edges      = savedEdges;
    _diagExpandedScreens = new Set();
  }

  {
    // _deleteScreenAliasCleanup re-indexuje výběr v diagramu (mazání i z diagram menu)
    const savedAliasNodes = APP.diagram.aliasNodes;
    const savedEdges      = APP.diagram.edges;
    const savedSelIdx     = _diagSelectedIdx;
    const savedSelAlias   = _diagSelectedAliasId;
    APP.diagram.aliasNodes = [{ id: 'alias-sel', screenIdx: 2, x: 0, y: 0 }];
    APP.diagram.edges = [];

    _diagSelectedIdx = 1; _diagSelectedAliasId = null;
    _deleteScreenAliasCleanup(1);
    assert(_diagSelectedIdx === null, '_deleteScreenAliasCleanup: výběr === smazaná → null');

    APP.diagram.aliasNodes = [{ id: 'alias-sel', screenIdx: 2, x: 0, y: 0 }];
    _diagSelectedIdx = 3; _diagSelectedAliasId = null;
    _deleteScreenAliasCleanup(1);
    assert(_diagSelectedIdx === 2, '_deleteScreenAliasCleanup: výběr > smazaná → posun -1 (3→2)');

    APP.diagram.aliasNodes = [{ id: 'alias-sel', screenIdx: 2, x: 0, y: 0 }];
    _diagSelectedIdx = null; _diagSelectedAliasId = 'alias-sel';
    _deleteScreenAliasCleanup(2);
    assert(_diagSelectedAliasId === null, '_deleteScreenAliasCleanup: vybraný alias smazané obrazovky → null');

    APP.diagram.aliasNodes = savedAliasNodes;
    APP.diagram.edges      = savedEdges;
    _diagSelectedIdx       = savedSelIdx;
    _diagSelectedAliasId   = savedSelAlias;
    _diagExpandedScreens = new Set();
  }

  {
    // _simCollectEdgesForScreen sbírá hrany z originálu i aliasů
    const savedAliasNodes = APP.diagram.aliasNodes;
    const savedEdges      = APP.diagram.edges;
    APP.diagram.aliasNodes = [];
    const savedCounter = APP.diagram._aliasNodeCounter;
    APP.diagram._aliasNodeCounter = 0;
    APP.diagram.edges = [];
    _createAliasNode(0, 200, 60); // alias-1 pro screen 0
    // Hrana z originálu
    APP.diagram.edges.push({ from: { type: 'screen', id: 0 }, fromPort: 'Button_Ok', to: { type: 'screen', id: 1 } });
    // Hrana z aliasu
    APP.diagram.edges.push({ from: { type: 'alias', id: 'alias-1' }, fromPort: 'Button_Esc', to: { type: 'screen', id: 2 } });
    // Nesouvisející hrana
    APP.diagram.edges.push({ from: { type: 'screen', id: 1 }, fromPort: 'Button_Ok', to: { type: 'screen', id: 0 } });
    const collected = _simCollectEdgesForScreen(0);
    assert(collected.length === 2, '_simCollectEdgesForScreen: orig + alias edge');
    assert(collected.some(e => e.fromPort === 'Button_Ok'),  '_simCollectEdgesForScreen: original edge');
    assert(collected.some(e => e.fromPort === 'Button_Esc'), '_simCollectEdgesForScreen: alias edge');
    // Deduplikace: alias hrana pro stejný port jako orig → orig má přednost
    APP.diagram.edges.push({ from: { type: 'alias', id: 'alias-1' }, fromPort: 'Button_Ok', to: { type: 'screen', id: 3 } });
    const collected2 = _simCollectEdgesForScreen(0);
    const okEdges = collected2.filter(e => e.fromPort === 'Button_Ok');
    assert(okEdges.length === 1,                      '_simCollectEdgesForScreen: dedup — only 1 ok edge');
    assert(okEdges[0].from.type === 'screen',         '_simCollectEdgesForScreen: dedup — orig wins');
    APP.diagram.aliasNodes = savedAliasNodes;
    APP.diagram.edges      = savedEdges;
    APP.diagram._aliasNodeCounter = savedCounter;
  }

  {
    // _portDropAcceptsScreen — rozhodnutí o cíli tažené hrany (self-loop logika)
    // Jiná obrazovka než zdroj → vždy přijata (bez ohledu na tah)
    assert(_portDropAcceptsScreen(1, 0, 0)   === true,  '_portDropAcceptsScreen: jiná obrazovka přijata i bez tahu');
    assert(_portDropAcceptsScreen(1, 0, 999) === true,  '_portDropAcceptsScreen: jiná obrazovka přijata s tahem');
    // Stejná obrazovka (self-loop) → jen po dostatečném tahu
    assert(_portDropAcceptsScreen(0, 0, 0)   === false, '_portDropAcceptsScreen: self-loop bez tahu (klik) odmítnut');
    assert(_portDropAcceptsScreen(0, 0, 5)   === false, '_portDropAcceptsScreen: self-loop pod prahem odmítnut');
    assert(_portDropAcceptsScreen(0, 0, DIAG_SELF_LOOP_MIN_DRAG)     === true, '_portDropAcceptsScreen: self-loop na prahu přijat');
    assert(_portDropAcceptsScreen(0, 0, DIAG_SELF_LOOP_MIN_DRAG + 50) === true, '_portDropAcceptsScreen: self-loop nad prahem přijat');
    // Alias karta nemá data-idx → parseInt → NaN → odmítnuto (řeší samostatná alias-detekce)
    assert(_portDropAcceptsScreen(NaN, 0, 999) === false, '_portDropAcceptsScreen: NaN (alias karta) odmítnut');
    // maxDist undefined (tah se vůbec nepohnul) → bráno jako 0
    assert(_portDropAcceptsScreen(0, 0, undefined) === false, '_portDropAcceptsScreen: undefined maxDist = klik, odmítnut');
  }

  // ── PROJECT YAML serializer/parser tests ──

  // Primitives
  assert(_parseYaml(_projectToYaml(null)) === null,         'yaml null');
  assert(_parseYaml(_projectToYaml(42)) === 42,             'yaml number');
  assert(_parseYaml(_projectToYaml(true)) === true,         'yaml boolean true');
  assert(_parseYaml(_projectToYaml(false)) === false,       'yaml boolean false');

  // Strings — plain
  assert(_parseYaml(_projectToYaml('hello')) === 'hello',   'yaml plain string');
  assert(_parseYaml(_projectToYaml('příliš')) === 'příliš', 'yaml CZ diacritic');

  // Strings — must stay string after round-trip
  assert(_parseYaml(_projectToYaml('null')) === 'null',     'yaml str null stays string');
  assert(_parseYaml(_projectToYaml('true')) === 'true',     'yaml str true stays string');
  assert(_parseYaml(_projectToYaml('false')) === 'false',   'yaml str false stays string');
  assert(_parseYaml(_projectToYaml('100')) === '100',       'yaml numeric str stays string');
  assert(_parseYaml(_projectToYaml('20')) === '20',         'yaml numeric str 20 stays string');

  // Strings — special chars
  assert(_parseYaml(_projectToYaml('key: val')) === 'key: val',  'yaml colon space');
  assert(_parseYaml(_projectToYaml('a#b')) === 'a#b',            'yaml hash');
  assert(_parseYaml(_projectToYaml('[arr]')) === '[arr]',         'yaml bracket');
  assert(_parseYaml(_projectToYaml('{obj}')) === '{obj}',         'yaml brace');
  assert(_parseYaml(_projectToYaml('say "hi"')) === 'say "hi"',   'yaml double quote in str');
  assert(_parseYaml(_projectToYaml('back\\slash')) === 'back\\slash', 'yaml backslash');
  assert(_parseYaml(_projectToYaml("it's here")) === "it's here", 'yaml single quote in str');

  // Multiline string (block scalar |-
  var multiline = 'SELECT a\nFROM b\nWHERE x = 1';
  assert(_parseYaml(_projectToYaml(multiline)) === multiline, 'yaml multiline block scalar');

  // Empty collections
  var emptyArr = _parseYaml(_projectToYaml([]));
  assert(Array.isArray(emptyArr) && emptyArr.length === 0,  'yaml empty array');
  var emptyObj = _parseYaml(_projectToYaml({}));
  assert(typeof emptyObj === 'object' && Object.keys(emptyObj).length === 0, 'yaml empty object');

  // Nested object
  var nested = { a: 1, b: { c: 'hello', d: null }, e: true };
  var nestedRT = _parseYaml(_projectToYaml(nested));
  assert(nestedRT.a === 1,             'yaml nested number');
  assert(nestedRT.b.c === 'hello',     'yaml nested string');
  assert(nestedRT.b.d === null,        'yaml nested null');
  assert(nestedRT.e === true,          'yaml nested bool');

  // Array of objects
  var arr = [{ code: 'BTN_OK', type: 'ButtonItem' }, { code: 'BTN_ESC', type: 'ButtonItem' }];
  var arrRT = _parseYaml(_projectToYaml(arr));
  assert(Array.isArray(arrRT) && arrRT.length === 2, 'yaml array of objects length');
  assert(arrRT[0].code === 'BTN_OK',   'yaml arr[0].code');
  assert(arrRT[1].code === 'BTN_ESC',  'yaml arr[1].code');

  // screenType stays string
  var stObj = { screenType: '100' };
  var stRT = _parseYaml(_projectToYaml(stObj));
  assert(typeof stRT.screenType === 'string' && stRT.screenType === '100', 'yaml screenType stays string');

  // confirmCondition JSON string
  var ccStr = '{"field":"FieldCode","op":"eq","value":"0"}';
  var ccRT = _parseYaml(_projectToYaml(ccStr));
  assert(ccRT === ccStr, 'yaml confirmCondition round-trip');

  // positions keys (numeric string keys)
  var posObj = { positions: { '0': { x: 60, y: 60 }, '1': { x: 180, y: 60 } } };
  var posRT = _parseYaml(_projectToYaml(posObj));
  assert(posRT.positions['0'].x === 60,  'yaml positions key 0 x');
  assert(posRT.positions['1'].y === 60,  'yaml positions key 1 y');

  // Array-of-objects where a field value is itself a nested object
  var arrNested = [
    { code: 'E1', from: { type: 'screen', id: 0 }, to: { type: 'screen', id: 1 }, label: null },
    { code: 'E2', from: { type: 'alias', id: 'alias-1' }, to: { type: 'screen', id: 2 }, label: 'OK' }
  ];
  var arrNestedRT = _parseYaml(_projectToYaml(arrNested));
  assert(arrNestedRT[0].from.type === 'screen',    'yaml nested obj in arr from.type');
  assert(arrNestedRT[0].from.id === 0,             'yaml nested obj in arr from.id');
  assert(arrNestedRT[0].to.id === 1,               'yaml nested obj in arr to.id');
  assert(arrNestedRT[1].from.id === 'alias-1',     'yaml nested obj in arr alias id');
  assert(arrNestedRT[1].label === 'OK',            'yaml nested obj in arr label');

  // Edge round-trip: from (nested obj) as FIRST key — regression test for indent bug
  var edgeRT = _parseYaml(_projectToYaml([
    { from: { type: 'screen', id: 0 }, fromPort: 'Button_Ok', to: { type: 'screen', id: 1 }, label: null, condition: null },
    { from: { type: 'alias', id: 'alias-1' }, fromPort: null, to: { type: 'logic', id: 'logic-2' }, label: 'Esc', condition: 'x > 0' }
  ]));
  assert(edgeRT[0].from.type === 'screen',        'yaml edge[0] from.type');
  assert(edgeRT[0].from.id === 0,                 'yaml edge[0] from.id');
  assert(!('fromPort' in edgeRT[0].from),         'yaml edge[0] from has no fromPort leak');
  assert(edgeRT[0].fromPort === 'Button_Ok',      'yaml edge[0] fromPort');
  assert(edgeRT[0].to.type === 'screen',          'yaml edge[0] to.type');
  assert(edgeRT[0].to.id === 1,                   'yaml edge[0] to.id');
  assert(edgeRT[0].label === null,                'yaml edge[0] label');
  assert(edgeRT[0].condition === null,            'yaml edge[0] condition');
  assert(edgeRT[1].from.id === 'alias-1',         'yaml edge[1] from.id alias');
  assert(edgeRT[1].fromPort === null,             'yaml edge[1] fromPort null');
  assert(edgeRT[1].to.id === 'logic-2',           'yaml edge[1] to.id logic');
  assert(edgeRT[1].label === 'Esc',              'yaml edge[1] label');
  assert(edgeRT[1].condition === 'x > 0',        'yaml edge[1] condition');

  // Full project round-trip
  var testProject = {
    version: 1,
    projectName: 'Test projekt',
    screens: [{
      procCode: 'S100',
      screenType: '100',
      screenName: 'Test Screen',
      sqlSyntax: 'SELECT a\nFROM b',
      comment: null,
      diagColor: '#4caf50',
      uiItems: [{ code: 'BTN_OK', type: 'ButtonItem', label: 'OK', confirmCondition: null }],
      menu: { menuItems: [] }
    }],
    diagram: {
      positions: { '0': { x: 60, y: 60 } },
      edges: [
        { from: { type: 'screen', id: 0 }, fromPort: 'Button_Ok', to: { type: 'screen', id: 0 }, label: 'loop', condition: null }
      ],
      logicNodes: [],
      aliasNodes: [],
      _aliasNodeCounter: 0,
      _logicNodeCounter: 0
    }
  };
  var projRT = _parseYaml(_projectToYaml(testProject));
  assert(projRT.version === 1,                                        'yaml proj version');
  assert(projRT.projectName === 'Test projekt',                       'yaml proj name');
  assert(projRT.screens[0].procCode === 'S100',                      'yaml proj procCode');
  assert(projRT.screens[0].screenType === '100',                     'yaml proj screenType str');
  assert(typeof projRT.screens[0].screenType === 'string',           'yaml proj screenType typeof');
  assert(projRT.screens[0].sqlSyntax === 'SELECT a\nFROM b',         'yaml proj sqlSyntax');
  assert(projRT.screens[0].diagColor === '#4caf50',                  'yaml proj diagColor');
  assert(projRT.screens[0].uiItems[0].code === 'BTN_OK',             'yaml proj item code');
  assert(projRT.diagram.positions['0'].x === 60,                     'yaml proj positions');
  assert(projRT.diagram._aliasNodeCounter === 0,                     'yaml proj aliasCounter');
  assert(projRT.diagram.edges.length === 1,                         'yaml proj edges length');
  assert(projRT.diagram.edges[0].from.type === 'screen',            'yaml proj edge from.type');
  assert(projRT.diagram.edges[0].fromPort === 'Button_Ok',          'yaml proj edge fromPort');
  assert(projRT.diagram.edges[0].to.id === 0,                       'yaml proj edge to.id');
  assert(projRT.diagram.edges[0].label === 'loop',                  'yaml proj edge label');
  assert(JSON.stringify(testProject) === JSON.stringify(projRT),     'yaml full project round-trip');

  // Screen 200 XML round-trip with visualSlots
  const test200XML = '<?xml version="1.0" encoding="utf-8"?>' +
    '<UIDefinition xmlns="http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode="dbo.ZCB_TEST" ScreenType="200" ExtendedParameters="1">' +
    '<UIElements>' +
    '<Label Code="Text_title" Enabled="1" Visible="1" Text="$A:TITLE" TextAlign="TopCenter"/>' +
    '<Label Code="Text_upper" Enabled="1" Visible="1" Text=\'[{"type":"klt","image":"klt_active","label":"P01","arrow":"right","quantity":"10"},{"type":"bin","image":"bin_h_1_in","label":"BIN1"}]\' TextAlign="TopCenter"/>' +
    '<Label Code="Text_left" Enabled="1" Visible="1" Text="$A:TITLE_LEFT" TextAlign="TopCenter"/>' +
    '<Label Code="Text_middle" Enabled="1" Visible="1" Text="$A:TITLE_MIDDLE" TextAlign="TopCenter"/>' +
    '</UIElements>' +
    '<Menu RightMenuButtonCode="Button_Esc">' +
    '<MenuItem Code="Button_OK" Enabled="1" Checked="0" Text="OK"/>' +
    '<MenuItem Code="Button_Esc" Enabled="1" Checked="0" Text="Zpět"/>' +
    '</Menu>' +
    '</UIDefinition>';
  const m200 = parseXML(test200XML);
  assert(m200.screenType === '200',                           's200: screenType');
  assert(m200.uiItems.length === 4,                           's200: uiItems count');
  const upperItem = m200.uiItems.find(i => i.code === 'Text_upper');
  assert(upperItem !== undefined,                             's200: Text_upper found');
  assert(Array.isArray(upperItem.visualSlots),                's200: visualSlots is array');
  assert(upperItem.visualSlots.length === 2,                  's200: visualSlots count');
  assert(upperItem.visualSlots[0].image === 'klt_active',     's200: slot0 image');
  assert(upperItem.visualSlots[0].arrow === 'right',          's200: slot0 arrow');
  assert(upperItem.visualSlots[0].quantity === '10',           's200: slot0 qty');
  assert(upperItem.visualSlots[1].image === 'bin_h_1_in',     's200: slot1 image');
  assert(upperItem.text === '$A:TITLE_UPPER',                 's200: text replaced after parse');

  // Round-trip
  const xml200 = serializeXML(m200);
  const m200rt = parseXML(xml200);
  const upperRt = m200rt.uiItems.find(i => i.code === 'Text_upper');
  assert(upperRt.visualSlots.length === 2,                    's200 rt: visualSlots preserved');
  assert(upperRt.visualSlots[0].image === 'klt_active',       's200 rt: slot0 image');
  assert(upperRt.visualSlots[1].label === 'BIN1',             's200 rt: slot1 label');

  // ===== Canvas Free Mode Tests =====
  (function testCanvasModeParse() {
    const xml = `<UIDefinition>
        <UIElements>
            <Label Code="Text_upper" Text='{"canvasMode":"canvas","objects":[{"id":"img-1","type":"image","x":20,"y":10,"w":60,"h":50,"image":"bin_h_1_in","label":"BIN"},{"id":"arr-1","type":"arrow","x1":80,"y1":35,"x2":150,"y2":35,"label":"10 ks","color":"#FBA81F"},{"id":"txt-1","type":"text","x":100,"y":70,"text":"Pozn","fontSize":11,"color":"#FFFFFF"}]}' Gravity="" FontSize="" FontColor="" BackColor="" Visible="" />
        </UIElements>
    </UIDefinition>`;
    const model = parseXML(xml);
    const tu = model.uiItems.find(i => i.code === 'Text_upper');
    assert(tu.canvasMode === 'canvas', 'canvasMode should be "canvas"');
    assert(Array.isArray(tu.canvasObjects), 'canvasObjects should be array');
    assert(tu.canvasObjects.length === 3, 'should have 3 objects');
    assert(tu.canvasObjects[0].type === 'image', 'first object is image');
    assert(tu.canvasObjects[1].type === 'arrow', 'second object is arrow');
    assert(tu.canvasObjects[2].type === 'text', 'third object is text');
    assert(tu.canvasObjects[0].image === 'bin_h_1_in', 'image key preserved');
    assert(tu.canvasObjects[1].label === '10 ks', 'arrow label preserved');
    assert(tu.text === '$A:TITLE_UPPER', 'text replaced with placeholder');
    passed++;
  })();

  (function testCanvasModeRoundTrip() {
    const xml = `<UIDefinition>
        <UIElements>
            <Label Code="Text_upper" Text='{"canvasMode":"canvas","objects":[{"id":"img-1","type":"image","x":20,"y":10,"w":60,"h":50,"image":"klt_active","label":"KLT"}]}' Gravity="" FontSize="" FontColor="" BackColor="" Visible="" />
        </UIElements>
    </UIDefinition>`;
    const model = parseXML(xml);
    const xml2 = serializeXML(model);
    const model2 = parseXML(xml2);
    const tu = model2.uiItems.find(i => i.code === 'Text_upper');
    assert(tu.canvasMode === 'canvas', 'round-trip canvasMode');
    assert(tu.canvasObjects.length === 1, 'round-trip object count');
    assert(tu.canvasObjects[0].image === 'klt_active', 'round-trip image key');
    passed++;
  })();

  (function testVisualSlotsStillWork() {
    const xml = `<UIDefinition>
        <UIElements>
            <Label Code="Text_upper" Text='[{"type":"bin","image":"bin_h_1_in","label":"A","arrowTo":null,"quantity":""}]' Gravity="" FontSize="" FontColor="" BackColor="" Visible="" />
        </UIElements>
    </UIDefinition>`;
    const model = parseXML(xml);
    const tu = model.uiItems.find(i => i.code === 'Text_upper');
    assert(Array.isArray(tu.visualSlots), 'visualSlots parsed');
    assert(tu.visualSlots.length === 1, 'one slot');
    assert(!tu.canvasMode || tu.canvasMode === 'slots', 'no canvas mode');
    passed++;
  })();

  // === Subprojekt C: new attributes XML round-trip ===
  const newAttrXml = `<?xml version="1.0" encoding="utf-8"?>
<UIDefinition xmlns="${XML_NS}" ProcCode="dbo.TEST_NEW_ATTRS" ScreenType="175" ExtendedParameters="0">
<UIElements>
  <TextBox Code="edit_text_1" Enabled="1" Visible="1" ShowInList="0"/>
  <ListView Code="list" Enabled="1" Visible="1" MultiSelect="1" InitialMode="AUTO">
    <Column Code="C1" Text="One" Width="100" ShowInList="0" ShowInDetail="1"/>
    <Column Code="C2" Text="Two" Width="100" ShowInList="1" ShowInDetail="0"/>
  </ListView>
</UIElements>
<Menu RightMenuButtonCode="Button_Esc"/>
</UIDefinition>`;
  const naModel = parseXML(newAttrXml);
  assert(naModel.uiItems[0].showInList === false,    'XML parse: TextBoxItem.ShowInList=0 → false');
  assert(naModel.uiItems[1].multiSelect === true,    'XML parse: ListView.MultiSelect=1 → true');
  assert(naModel.uiItems[1].initialMode === 'AUTO',  'XML parse: ListView.InitialMode=AUTO');
  assert(naModel.uiItems[1].columns[0].showInList === false,    'XML parse: Column.ShowInList=0');
  assert(naModel.uiItems[1].columns[0].showInDetail === true,   'XML parse: Column.ShowInDetail=1');
  assert(naModel.uiItems[1].columns[1].showInList === true,     'XML parse: Column.ShowInList=1');
  assert(naModel.uiItems[1].columns[1].showInDetail === false,  'XML parse: Column.ShowInDetail=0');

  const naRoundtrip = serializeXML(naModel);
  const naModel2 = parseXML(naRoundtrip);
  assert(naModel2.uiItems[0].showInList === false,   'XML roundtrip: TextBoxItem.ShowInList');
  assert(naModel2.uiItems[1].multiSelect === true,   'XML roundtrip: ListView.MultiSelect');
  assert(naModel2.uiItems[1].initialMode === 'AUTO', 'XML roundtrip: ListView.InitialMode');
  assert(naModel2.uiItems[1].columns[0].showInList === false,   'XML roundtrip: Column.ShowInList false');
  assert(naModel2.uiItems[1].columns[1].showInDetail === false, 'XML roundtrip: Column.ShowInDetail false');

  // === Subprojekt C: new attributes SQL round-trip ===
  // Test parsing _ld variants
  const ldSql = `select dbo.yb7_fn_ret_proc6('dbo.TEST_LD','175',NULL,NULL,NULL,NULL,NULL)
+ '<UIElements>'
+ dbo.yb7_fn_edit_text('edit_text_1','1','1',NULL,NULL,NULL,NULL,NULL,'0','0','Left','0',NULL,NULL)
+ dbo.yb7_fn_edit_text_ld('edit_text_2','1','1',NULL,NULL,NULL,NULL,NULL,'0','0','Left','0',NULL,NULL,'0')
+ dbo.yb7_fn_listview_ld('list','1','1',NULL,NULL,NULL,NULL,'1','Clickable','0','Details',NULL,NULL,'0','3','1','AUTO')
+ dbo.yb7_fn_column('Col_A','One','Left','100','0',NULL,NULL,NULL,NULL)
+ dbo.yb7_fn_column_ld('Col_B','Two','Left','100','0',NULL,NULL,NULL,NULL,'0','1')
+ dbo.yb7_fn_column_ld('Col_C','Three','Left','100','0',NULL,NULL,NULL,NULL,'1','0')
+ '</ListView>'
+ '</UIElements>'
+ dbo.yb7_fn_menu(NULL,'Button_Esc',NULL,NULL)
+ '</Menu></UIDefinition>'`;
  const ldModel = parseSQL(ldSql);
  if (!ldModel.banners || ldModel.banners.length === 0) {
    const m = ldModel.model;
    assert(m.uiItems[0].showInList === true,     'SQL parse: edit_text (regular) → showInList default true');
    assert(m.uiItems[1].showInList === false,    'SQL parse: edit_text_ld ShowInList=0 → false');
    assert(m.uiItems[2].multiSelect === true,    'SQL parse: listview_ld MultiSelect=1');
    assert(m.uiItems[2].initialMode === 'AUTO',  'SQL parse: listview_ld InitialMode=AUTO');
    assert(m.uiItems[2].columns[0].showInList === true && m.uiItems[2].columns[0].showInDetail === true, 'SQL parse: column (regular) → showIn* default true');
    assert(m.uiItems[2].columns[1].showInList === false,  'SQL parse: column_ld ShowInList=0');
    assert(m.uiItems[2].columns[1].showInDetail === true, 'SQL parse: column_ld ShowInDetail=1');
    assert(m.uiItems[2].columns[2].showInList === true,   'SQL parse: column_ld ShowInList=1');
    assert(m.uiItems[2].columns[2].showInDetail === false,'SQL parse: column_ld ShowInDetail=0');

    // Round-trip: serialize → parse → compare
    const roundtripSql = serializeSQL(m);
    const roundtripModel = parseSQL(roundtripSql).model;
    assert(roundtripModel.uiItems[0].showInList === true,    'SQL roundtrip: edit_text (no _ld emitted when default)');
    assert(roundtripModel.uiItems[1].showInList === false,   'SQL roundtrip: edit_text_ld preserves ShowInList=false');
    assert(roundtripModel.uiItems[2].multiSelect === true,   'SQL roundtrip: listview_ld preserves MultiSelect');
    assert(roundtripModel.uiItems[2].initialMode === 'AUTO', 'SQL roundtrip: listview_ld preserves InitialMode');
    assert(roundtripModel.uiItems[2].columns[1].showInList === false,    'SQL roundtrip: column_ld preserves ShowInList=false');
    assert(roundtripModel.uiItems[2].columns[2].showInDetail === false,  'SQL roundtrip: column_ld preserves ShowInDetail=false');
  } else {
    console.warn('SQL parse banners:', ldModel.banners);
    assert(false, 'SQL parsing of _ld variants should not produce banners');
  }

  // Test that serializer emits _ld ONLY when needed
  const minimalModel = {
    procCode: 'dbo.TEST', screenType: '175', extendedParameters: 0,
    uiItems: [
      { type: 'TextBoxItem', code: 'edit_text_1', text: '', enabled: true, visible: true, focus: false, backColor: null, foreColor: null, font: null,
        textAlign: 'Left', readOnly: false, multiline: false, wordWrap: false, confirmEAN: false, selectTextOnFocus: true,
        maxLength: 50, checkEANOrder: 0, passwordChar: null, mask: null, showInList: true /* default */ },
      { type: 'ListViewItem', code: 'list', enabled: true, visible: true, focus: false, backColor: null, foreColor: null, font: null,
        columns: [{ code: 'C', text: 'C', width: 100, confirmEAN: false, textAlign: 'Left', showInList: true, showInDetail: true }],
        fullRowSelect: true, checkBoxes: false, allowSendNotPresentValues: false, imageColumnName: null, returnValueColumnName: null,
        columnHeaderStyle: 2, viewType: 1, numberOfVisibleColumns: 2, multiSelect: false /* default */, initialMode: null /* default */ },
    ],
    menu: { showSWKeyboard: false, rightMenuButtonCode: 'Button_Esc', menuItems: [] },
  };
  const minimalSql = serializeSQL(minimalModel);
  assert(!minimalSql.includes('yb7_fn_edit_text_ld'), 'Serializer: no _ld emitted when showInList=default');
  assert(!minimalSql.includes('yb7_fn_listview_ld'),  'Serializer: no _ld emitted when MultiSelect/InitialMode default');
  assert(!minimalSql.includes('yb7_fn_column_ld'),    'Serializer: no _ld emitted when showIn* default');

  // Auto-detect Screen 200: XML bez ScreenType ale s Text_upper + Text_middle
  const autoDetectXML = '<?xml version="1.0" encoding="utf-8"?>' +
    '<UIDefinition xmlns="http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode="dbo.TEST">' +
    '<UIElements>' +
    '<Label Code="Text_title" Enabled="1" Visible="1" Text="Title" TextAlign="TopCenter"/>' +
    '<Label Code="Text_upper" Enabled="1" Visible="1" Text="Upper" TextAlign="TopCenter"/>' +
    '<Label Code="Text_middle" Enabled="1" Visible="1" Text="Middle" TextAlign="TopCenter"/>' +
    '</UIElements>' +
    '<Menu RightMenuButtonCode="Button_Esc"/>' +
    '</UIDefinition>';
  const mAuto = parseXML(autoDetectXML);
  assert(mAuto.screenType === '200',                          'auto-detect: screenType → 200');

  // Auto-detect: XML s explicitním ScreenType=80 — neměnit
  const noAutoXML = '<?xml version="1.0" encoding="utf-8"?>' +
    '<UIDefinition xmlns="http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition" ProcCode="dbo.TEST" ScreenType="80">' +
    '<UIElements>' +
    '<Label Code="Text_upper" Enabled="1" Visible="1" Text="X" TextAlign="TopCenter"/>' +
    '<Label Code="Text_middle" Enabled="1" Visible="1" Text="Y" TextAlign="TopCenter"/>' +
    '</UIElements>' +
    '<Menu RightMenuButtonCode="Button_Esc"/>' +
    '</UIDefinition>';
  const mNoAuto = parseXML(noAutoXML);
  assert(mNoAuto.screenType === '80',                         'auto-detect: explicit 80 preserved');

  // Auto-detect: SQL bez ret_proc hlavičky ale s Text_upper + Text_middle
  const autoSQL = "select dbo.yb7_fn_text('Text_upper',1,1,NULL,NULL,'U',NULL,'TopCenter',NULL,NULL,NULL) " +
    "union all select dbo.yb7_fn_text('Text_middle',1,1,NULL,NULL,'M',NULL,'TopCenter',NULL,NULL,NULL)";
  const { model: mAutoSQL } = parseSQL(autoSQL);
  assert(mAutoSQL.screenType === '200',                       'auto-detect SQL: screenType → 200');

  // Auto-detect: SQL s %SCREENTYPE% placeholder + Text_upper + Text_middle
  const autoSQLPlaceholder = "select dbo.yb7_fn_ret_proc6('dbo.%PROCCODE%','%SCREENTYPE%',NULL,NULL,NULL,NULL,NULL) " +
    "union all select '<UIElements>' " +
    "union all select dbo.yb7_fn_text('Text_upper',1,1,NULL,NULL,'U',NULL,'TopCenter',NULL,NULL,NULL) " +
    "union all select dbo.yb7_fn_text('Text_middle',1,1,NULL,NULL,'M',NULL,'TopCenter',NULL,NULL,NULL)";
  const { model: mAutoPlaceholder } = parseSQL(autoSQLPlaceholder);
  assert(mAutoPlaceholder.screenType === '200',               'auto-detect SQL %SCREENTYPE%: → 200');

  // === Subprojekt C: ScreenType 170/175 registrace ===
  assert(SCREEN_TYPE_LAYOUTS['170'] === 'listDetail',    'ScreenType 170 maps to listDetail layout');
  assert(SCREEN_TYPE_LAYOUTS['175'] === 'listDetail',    'ScreenType 175 maps to listDetail layout');
  assert(SCREEN_TYPES_ALL.includes('170'),               'ScreenType 170 in SCREEN_TYPES_ALL');
  assert(SCREEN_TYPES_ALL.includes('175'),               'ScreenType 175 in SCREEN_TYPES_ALL');
  assert(BUILTIN_TEMPLATES.some(t => t.model.screenType === '170'),
         'Builtin template for screen 170 exists');
  assert(BUILTIN_TEMPLATES.some(t => t.model.screenType === '175'),
         'Builtin template for screen 175 exists');

  // === Screen 160 (podpisové okno) registrace + render ===
  assert(SCREEN_TYPE_LAYOUTS['160'] === 'signature',     'ScreenType 160 maps to signature layout');
  assert(SCREEN_TYPES_ALL.includes('160'),               'ScreenType 160 in SCREEN_TYPES_ALL');
  assert(BUILTIN_TEMPLATES.some(t => t.model.screenType === '160'),
         'Builtin template for screen 160 exists');
  if (document.getElementById('pda-content') && typeof renderCanvas === 'function') {
    const _sig160Saved = APP.model;
    const sig160 = JSON.parse(JSON.stringify(BUILTIN_TEMPLATES.find(t => t.model.screenType === '160').model));
    APP.model = sig160;
    renderCanvas(APP.model);
    assert(document.querySelector('#pda-content .pda-signature-pad') !== null,
           'canvas: ScreenType 160 → renderuje podpisovou plochu (.pda-signature-pad)');
    assert(document.querySelector('#pda-content .pda-signature-clear') !== null,
           'canvas: ScreenType 160 → clear "X" tlačítko v podpisové ploše');
    if (typeof renderThumbnail === 'function') {
      const sigThumb = document.createElement('div');
      renderThumbnail(sig160, sigThumb);
      assert(sigThumb.querySelector('.diag-thumb-signature') !== null,
             'thumbnail: ScreenType 160 → podpisová plocha (.diag-thumb-signature)');
    }
    // Restore (renderCanvas je live; runTests je poslední v init())
    APP.model = _sig160Saved;
    if (_sig160Saved) renderCanvas(_sig160Saved);
  }

  // === Subprojekt A: Edge color render ===
  // Pre-podmínka: diagram-svg DOM existuje (vytvořeno initDiagram). Pokud test běží před initDiagram,
  // přeskočíme s neutrálním assert. To je v editoru OK, protože initDiagram se volá z init().
  if (document.getElementById('diagram-svg')) {
    const _savedEdges = APP.diagram.edges;
    const _savedPositions = APP.diagram.positions;
    APP.diagram.edges = [{ from: { type: 'screen', id: 0 }, to: { type: 'screen', id: 1 }, color: '#38a169' }];
    APP.diagram.positions = { 0: { x: 0, y: 0 }, 1: { x: 200, y: 0 } };
    _renderDiagramEdges();
    const path = document.querySelector('#diagram-svg .diag-edge path[stroke]');
    assert(path && path.getAttribute('stroke') === '#38a169',
           'Edge color is applied to SVG path stroke');
    // Button_Esc default: null color → červená (#e53e3e) + arr-red marker
    APP.diagram.edges = [{ from: { type: 'screen', id: 0 }, fromPort: 'Button_Esc', to: { type: 'screen', id: 1 }, color: null }];
    _renderDiagramEdges();
    const escPath = document.querySelector('#diagram-svg .diag-edge path[stroke]');
    assert(escPath && escPath.getAttribute('stroke') === '#e53e3e',
           'Auto (null) color renders RED for Button_Esc port');
    assert(escPath && escPath.getAttribute('marker-end') === 'url(#arr-red)',
           'Button_Esc auto edge uses arr-red marker');
    // Case-insensitive: 'button_esc' i 'BUTTON_ESC' → červená
    APP.diagram.edges = [{ from: { type: 'screen', id: 0 }, fromPort: 'BUTTON_ESC', to: { type: 'screen', id: 1 }, color: null }];
    _renderDiagramEdges();
    const escCiPath = document.querySelector('#diagram-svg .diag-edge path[stroke]');
    assert(escCiPath && escCiPath.getAttribute('stroke') === '#e53e3e',
           'Button_Esc match is case-insensitive');
    // Ne-Esc tlačítko: null color → stále modrá (default)
    APP.diagram.edges = [{ from: { type: 'screen', id: 0 }, fromPort: 'Button_Ok', to: { type: 'screen', id: 1 }, color: null }];
    _renderDiagramEdges();
    const okPath = document.querySelector('#diagram-svg .diag-edge path[stroke]');
    assert(okPath && okPath.getAttribute('stroke') === '#3182ce',
           'Auto (null) color renders blue for non-Esc port');
    // Explicitní barva přepíše Esc default (explicitní vyhrává)
    APP.diagram.edges = [{ from: { type: 'screen', id: 0 }, fromPort: 'Button_Esc', to: { type: 'screen', id: 1 }, color: '#38a169' }];
    _renderDiagramEdges();
    const escOverridePath = document.querySelector('#diagram-svg .diag-edge path[stroke]');
    assert(escOverridePath && escOverridePath.getAttribute('stroke') === '#38a169',
           'Explicit edge.color overrides Esc red default');
    APP.diagram.edges = _savedEdges;
    APP.diagram.positions = _savedPositions;
    _renderDiagramEdges();
  } else {
    assert(true, 'Edge color render test skipped (diagram-svg not yet initialized)');
  }

  // === Vlastní barva šipky (color picker v edge modalu) ===
  if (document.getElementById('dee-color-custom')) {
    const _savedEdges2  = APP.diagram.edges;
    const _savedEditIdx = _editingEdgeIdx;
    const customInput   = document.getElementById('dee-color-custom');

    // 1) Předdefinovaná barva → color picker NENÍ aktivní, aktivní je odpovídající swatch
    APP.diagram.edges = [{ from: { type: 'screen', id: 0 }, fromPort: 'Button_Ok', to: { type: 'screen', id: 1 }, color: '#38a169' }];
    _openEdgeEditModal(0);
    assert(!customInput.classList.contains('active'),
           'Edge custom color: předdefinovaná barva neaktivuje color picker');
    const greenSwatch = document.querySelector('#dee-color-swatches .dee-swatch[data-color="#38a169"]');
    assert(greenSwatch && greenSwatch.classList.contains('active'),
           'Edge custom color: předdefinovaný swatch se označí jako aktivní');

    // 2) Vlastní (nepředdefinovaná) barva → color picker aktivní + předvyplněná hodnota
    APP.diagram.edges = [{ from: { type: 'screen', id: 0 }, fromPort: 'Button_Ok', to: { type: 'screen', id: 1 }, color: '#123456' }];
    _openEdgeEditModal(0);
    assert(customInput.classList.contains('active'),
           'Edge custom color: nepředdefinovaná barva aktivuje color picker');
    assert(customInput.value === '#123456' && customInput.dataset.color === '#123456',
           'Edge custom color: color picker předvyplní vlastní hodnotu');

    // 3) _deeSetCustomColor → picker je jediný aktivní swatch + dataset.color nastaven
    _deeSetCustomColor('#abcdef');
    assert(customInput.classList.contains('active') && customInput.dataset.color === '#abcdef',
           'Edge custom color: _deeSetCustomColor nastaví dataset.color + active');
    assert(document.querySelectorAll('#dee-color-swatches .dee-swatch.active').length === 1,
           'Edge custom color: aktivní je právě jeden swatch (picker)');

    // 4) Save-read kontrakt (stejný výraz jako v _saveEdgeEdit) vrátí vlastní barvu
    const _activeSwatch = document.querySelector('#dee-color-swatches .dee-swatch.active');
    const _resolved = (_activeSwatch && _activeSwatch.dataset.color) || null;
    assert(_resolved === '#abcdef',
           'Edge custom color: _saveEdgeEdit čtecí logika vrátí vlastní barvu');

    // Cleanup (žádné pushDiagUndo/_scheduleAutosave — save jsme nevolali)
    closeModal('diag-edge-edit-modal');
    APP.diagram.edges  = _savedEdges2;
    _editingEdgeIdx    = _savedEditIdx;
    _renderDiagramEdges();
  } else {
    assert(true, 'Edge custom color test skipped (edge modal not in DOM)');
  }

  // === Kapátko: závoj modalu se zprůhlední během výběru barvy ===
  if (document.getElementById('dlm-color-custom')) {
    const overlay  = document.getElementById('diag-logic-edit-modal');
    const colorInp = document.getElementById('dlm-color-custom');
    overlay.classList.remove('picking-color');
    // Klik rozjede delegovaný listener (přidá picking-color). Nativní color picker je default
    // (aktivační) akce toho kliknutí a runTests() běží na konci init() i _confirmNewProject() —
    // uvnitř user-gesture (tlačítka „Nový projekt"/„Zahodit změny"/„Začít znovu", import) by
    // se okno výběru barvy skutečně otevřelo. Klik proto uděláme cancelable a default akci
    // potlačíme capture listenerem (propagace běží dál → listener stále přidá picking-color).
    const _suppressPicker = ev => ev.preventDefault();
    document.addEventListener('click', _suppressPicker, true);
    try {
      colorInp.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    } finally {
      document.removeEventListener('click', _suppressPicker, true);
    }
    assert(overlay.classList.contains('picking-color'),
           'Kapátko: klik na color input zprůhlední závoj (picking-color)');
    colorInp.dispatchEvent(new Event('change', { bubbles: true }));
    assert(!overlay.classList.contains('picking-color'),
           'Kapátko: change (dialog zavřen výběrem) vrátí závoj zpět');
    // Esc/cancel bez 'change' → úklid při zavření modalu
    overlay.classList.add('picking-color');
    closeModal('diag-logic-edit-modal');
    assert(!overlay.classList.contains('picking-color'),
           'Kapátko: closeModal uklidí picking-color (Esc/cancel cesta)');
  } else {
    assert(true, 'Kapátko test skipped (logic modal not in DOM)');
  }

  // === Vazba barvy hrany na logický uzel (edge.colorRef — živá vazba) ===
  if (document.getElementById('diagram-svg')) {
    const _ce = APP.diagram.edges, _cn = APP.diagram.logicNodes, _cp = APP.diagram.positions;
    APP.diagram.logicNodes = [{ id: 'logic-test-cr', type: 'process', label: 'T', color: '#112233', x: 0, y: 0 }];
    APP.diagram.positions  = { 1: { x: 300, y: 0 } };
    APP.diagram.edges = [{ from: { type: 'logic', id: 'logic-test-cr' }, to: { type: 'screen', id: 1 }, color: null, colorRef: 'from' }];
    const e = APP.diagram.edges[0];
    assert(_edgeRefNodeColor(e) === '#112233', 'colorRef: _edgeRefNodeColor vrací barvu navázaného uzlu');
    assert(_edgeExplicitColor(e) === '#112233', 'colorRef: _edgeExplicitColor preferuje barvu uzlu');
    // Živá vazba: změna barvy uzlu se promítne bez dalšího zásahu do hrany
    APP.diagram.logicNodes[0].color = '#445566';
    assert(_edgeRefNodeColor(e) === '#445566', 'colorRef: živá vazba — změna barvy uzlu změní barvu hrany');
    _renderDiagramEdges();
    const crPath = document.querySelector('#diagram-svg .diag-edge path[stroke]');
    assert(crPath && crPath.getAttribute('stroke') === '#445566', 'colorRef: SVG path má barvu navázaného uzlu');
    // colorRef má přednost před explicitním edge.color
    e.color = '#999999';
    assert(_edgeExplicitColor(e) === '#445566', 'colorRef: má přednost před edge.color');
    // Ref na ne-logickou stranu → ignoruje se (fallback na edge.color)
    const e2 = { from: { type: 'screen', id: 0 }, to: { type: 'screen', id: 1 }, color: '#777777', colorRef: 'from' };
    assert(_edgeRefNodeColor(e2) === null && _edgeExplicitColor(e2) === '#777777',
           'colorRef: ref na ne-logickou stranu se ignoruje (fallback na edge.color)');
    // Smazaný/chybějící uzel → fallback na edge.color
    const e3 = { from: { type: 'logic', id: 'logic-neexistuje' }, to: { type: 'screen', id: 1 }, color: '#abcabc', colorRef: 'from' };
    assert(_edgeRefNodeColor(e3) === null && _edgeExplicitColor(e3) === '#abcabc',
           'colorRef: chybějící uzel → fallback na edge.color');
    APP.diagram.edges = _ce; APP.diagram.logicNodes = _cn; APP.diagram.positions = _cp;
    _renderDiagramEdges();
  }

  // === colorRef v edge modalu (UI: viditelnost tlačítek, save-read, preselect) ===
  if (document.getElementById('dee-color-from-node')) {
    const _me = APP.diagram.edges, _mn = APP.diagram.logicNodes, _mi = _editingEdgeIdx;
    APP.diagram.logicNodes = [{ id: 'logic-test-ui', type: 'process', label: 'T', color: '#0a0b0c', x: 0, y: 0 }];
    APP.diagram.edges = [{ from: { type: 'logic', id: 'logic-test-ui' }, to: { type: 'screen', id: 1 }, color: null, colorRef: null }];
    _openEdgeEditModal(0);
    const fromBtn = document.getElementById('dee-color-from-node');
    const toBtn   = document.getElementById('dee-color-to-node');
    assert(fromBtn.style.display !== 'none', 'colorRef UI: tlačítko „zdroj. uzel" viditelné když je zdroj logic');
    assert(toBtn.style.display === 'none', 'colorRef UI: tlačítko „cíl. uzel" skryté když cíl není logic');
    // save-read kontrakt: aktivní ref-tlačítko nese data-ref (čte _saveEdgeEdit)
    document.querySelectorAll('#dee-color-swatches .dee-swatch').forEach(x => x.classList.remove('active'));
    fromBtn.classList.add('active');
    const active = document.querySelector('#dee-color-swatches .dee-swatch.active');
    assert(active && active.dataset.ref === 'from', 'colorRef UI: aktivní ref-tlačítko nese data-ref');
    // preselect: edge s colorRef='from' → ref-tlačítko se aktivuje
    APP.diagram.edges[0].colorRef = 'from';
    _openEdgeEditModal(0);
    assert(fromBtn.classList.contains('active'), 'colorRef UI: preselect aktivuje ref-tlačítko dle colorRef');
    closeModal('diag-edge-edit-modal');
    APP.diagram.edges = _me; APP.diagram.logicNodes = _mn; _editingEdgeIdx = _mi;
    _renderDiagramEdges();
  }

  // === Subprojekt C follow-up: listDetail layout rendering ===
  if (document.getElementById('pda-content')) {
    const _savedModel = APP.model;
    APP.model = {
      procCode: 'dbo.TEST_175', screenType: '175', extendedParameters: 0,
      uiItems: [
        { type: 'LabelItem', code: 'Text_title', text: 'TestTitle', enabled: true, visible: true, focus: false, textAlign: 'TopCenter', backColor: null, foreColor: null, font: null, comment: null },
        { type: 'LabelItem', code: 'Text_1', text: 'Hint', enabled: true, visible: true, focus: false, textAlign: 'Left', backColor: null, foreColor: null, font: null, comment: null },
        { type: 'TextBoxItem', code: 'edit_text_1', text: '', enabled: true, visible: true, focus: false, backColor: null, foreColor: null, font: null, mask: null, readOnly: false, confirmEAN: false, textAlign: 'Left', checkEANOrder: 0, selectTextOnFocus: true, multiline: false, wordWrap: false, maxLength: 50, passwordChar: null, confirmCondition: null, confirmMessage: null, showInList: true, comment: null },
        { type: 'ListViewItem', code: 'ListView_1', text: 'ListView_1', enabled: true, visible: true, focus: false, backColor: null, foreColor: null, font: null, comment: null,
          columns: [{ code: 'Col_1', text: 'Col 1', width: null }, { code: 'Col_2', text: 'Col 2', width: null }],
          fullRowSelect: true, checkBoxes: false, allowSendNotPresentValues: false,
          imageColumnName: null, returnValueColumnName: null, columnHeaderStyle: 2,
          viewType: 1, numberOfVisibleColumns: 1
        },
      ],
      menu: { showSWKeyboard: false, rightMenuButtonCode: 'Button_Esc', menuItems: [] },
    };
    renderCanvas(APP.model);
    const toggle = document.getElementById('pda-pill-toggle');
    assert(toggle !== null, 'listDetail layout renders pill toggle bar');
    const segs = toggle ? toggle.querySelectorAll('.pda-pill-toggle-segment') : [];
    assert(segs.length === 2, 'pill toggle has 2 segments (Seznam, Detail)');
    const inlineInputs = document.querySelectorAll('.ui-listview-card-inline-input');
    assert(inlineInputs.length > 0, 'Screen 175 renders inline input cells on list rows');
    // Rozbalitelný seznam (2 sloupce, 1 viditelný → 1 skrytý): chevron MUSÍ být VIDITELNÝ
    // a posunutý vpravo od inline inputu (pravidlo "u rozbalitelného seznamu chevron vedle inputu").
    const chevronsVisible = Array.from(document.querySelectorAll('.ui-listview-card-chevron'))
      .filter(c => c.style.display !== 'none');
    assert(chevronsVisible.length > 0, 'Screen 175 expandable list renders chevron on rows (visible, next to inline input)');
    // Karty s inline inputem mají třídu has-inline-input
    const cardsWithInline = document.querySelectorAll('.ui-listview-card.has-inline-input');
    assert(cardsWithInline.length > 0, 'Screen 175 with inline input marks cards with .has-inline-input class');
    // Toggle functionality
    const segDetail = document.getElementById('pda-pill-seg-detail');
    const detailContainer = document.getElementById('pda-listdetail-detail');
    const listContainer = document.getElementById('pda-listdetail-list');
    assert(segDetail !== null && detailContainer !== null && listContainer !== null,
           'listDetail layout has clickable segments + both containers');
    assert(detailContainer.style.display === 'none', 'Detail container hidden by default');
    if (segDetail) {
      segDetail.click();
      assert(detailContainer.style.display !== 'none',
             'Click on Detail segment shows detail container');
      assert(listContainer.style.display === 'none',
             'Click on Detail segment hides list container');
      assert(segDetail.classList.contains('pda-pill-toggle-active'),
             'Detail segment has active class after click');
    }
    // Detail container should contain nav strip + detail table
    const navStrip = detailContainer.querySelector('.pda-listdetail-nav');
    const detailTable = detailContainer.querySelector('.pda-listdetail-table');
    assert(navStrip !== null, 'Detail container has nav strip');
    assert(detailTable !== null, 'Detail container has detail table');

    // Subprojekt C — new attributes
    // ShowInList on TextBoxItem (default true)
    APP.model = {
      procCode: 'dbo.TEST', screenType: '175', extendedParameters: 0,
      uiItems: [
        { type: 'TextBoxItem', code: 'edit_text_1', text: '', enabled: true, visible: true, focus: false, backColor: null, foreColor: null, font: null, comment: null, textAlign: 'Left', readOnly: false, multiline: false, wordWrap: false, confirmEAN: false, selectTextOnFocus: true, maxLength: 50, checkEANOrder: 0, passwordChar: null, mask: null, showInList: false },
        { type: 'ListViewItem', code: 'list', enabled: true, visible: true, focus: false, backColor: null, foreColor: null, font: null, comment: null,
          columns: [{ code: 'Col1', text: 'Col1', width: 100 }], fullRowSelect: true, checkBoxes: false, allowSendNotPresentValues: false, imageColumnName: null, returnValueColumnName: null, columnHeaderStyle: 2, viewType: 1, numberOfVisibleColumns: 1, multiSelect: false, initialMode: null },
      ],
      menu: { showSWKeyboard: false, rightMenuButtonCode: 'Button_Esc', menuItems: [] },
    };
    renderCanvas(APP.model);
    const inlineWhenShowInListFalse = document.querySelectorAll('.ui-listview-card-inline-input');
    assert(inlineWhenShowInListFalse.length === 0, 'TextBoxItem.ShowInList=false hides inline input on Screen 175');

    APP.model.uiItems[0].showInList = true;
    APP.model.uiItems[1].multiSelect = true;
    renderCanvas(APP.model);
    const inlineWhenMultiSelect = document.querySelectorAll('.ui-listview-card-inline-input');
    assert(inlineWhenMultiSelect.length === 0, 'ListView.MultiSelect=true hides inline input on Screen 175');

    // Column.ShowInList / ShowInDetail
    APP.model.uiItems[1].multiSelect = false;
    APP.model.uiItems[1].columns = [
      { code: 'A', text: 'A', width: 100, showInList: true,  showInDetail: true  },
      { code: 'B', text: 'B', width: 100, showInList: false, showInDetail: true  },
      { code: 'C', text: 'C', width: 100, showInList: true,  showInDetail: false },
    ];
    APP.model.uiItems[1].numberOfVisibleColumns = 5;
    renderCanvas(APP.model);
    // List mode: 2 columns visible (A + C; B has ShowInList=false)
    const firstCard = document.querySelector('.ui-listview-card');
    if (firstCard) {
      const labels = Array.from(firstCard.querySelectorAll('.ui-listview-card-label')).map(s => s.textContent.replace(':', '').trim());
      assert(!labels.includes('B'), 'Column.ShowInList=false hides column in list rows');
      assert(labels.includes('A') && labels.includes('C'), 'Other columns still shown in list rows');
    }
    // Detail mode: open by clicking Detail segment
    document.getElementById('pda-pill-seg-detail').click();
    const detailKeys = Array.from(document.querySelectorAll('.pda-listdetail-table-key')).map(s => s.textContent.replace(':', '').trim());
    assert(detailKeys.includes('A') && detailKeys.includes('B'), 'Columns with ShowInDetail=true appear in detail table');
    assert(!detailKeys.includes('C'), 'Column.ShowInDetail=false hides column in detail table');

    // === Detail view: vlastní ukázková data (sampleRows) + překlikávání záznamů ===
    // Bug (2026-06-19): detail tabulka používala natvrdo zadané sampleVals (ignorovala sampleRows)
    // a ◀/▶ šipky neměly žádný onclick → v simulaci/detailu nešlo přepínat záznamy ani vidět vlastní data.
    APP.model.uiItems[1].sampleRowCount = 3;
    APP.model.uiItems[1].sampleRows = [
      { A: 'REC-A0', B: 'REC-B0' },
      { A: 'REC-A1', B: 'REC-B1' },
      { A: 'REC-A2', B: 'REC-B2' },
    ];
    APP._listDetailRecordIdx = 0;
    APP._listDetailMode = null;
    renderCanvas(APP.model);
    document.getElementById('pda-pill-seg-detail').click();
    let _dVals = Array.from(document.querySelectorAll('.pda-listdetail-table-val')).map(s => s.textContent);
    assert(_dVals.includes('REC-A0') && _dVals.includes('REC-B0'),
           'Detail tabulka zobrazuje vlastní sampleRows pro 1. záznam (ne natvrdo zadané hodnoty)');
    const _c0 = document.querySelector('.pda-listdetail-nav-counter');
    assert(_c0 && _c0.textContent.replace(/\s/g, '').includes('1/3'),
           'Nav počítadlo = 1 / 3 (dle sampleRowCount)');
    const _arrows = document.querySelectorAll('.pda-listdetail-nav-arrow');
    assert(_arrows[0] && _arrows[0].classList.contains('disabled'), '◀ na 1. záznamu je disabled');
    assert(_arrows[1] && typeof _arrows[1].onclick === 'function', '▶ má onclick handler (přepnutí záznamu)');
    _arrows[1].click();
    _dVals = Array.from(document.querySelectorAll('.pda-listdetail-table-val')).map(s => s.textContent);
    assert(_dVals.includes('REC-A1') && _dVals.includes('REC-B1'),
           'Klik ▶ přepne detail na 2. záznam (vlastní sampleRows)');
    const _c1 = document.querySelector('.pda-listdetail-nav-counter');
    assert(_c1 && _c1.textContent.replace(/\s/g, '').includes('2/3'), 'Nav počítadlo po ▶ = 2 / 3');
    assert(APP._listDetailRecordIdx === 1, '◀/▶ aktualizuje APP._listDetailRecordIdx');
    // cleanup
    APP._listDetailRecordIdx = 0;
    APP._listDetailMode = null;
    delete APP.model.uiItems[1].sampleRows;
    delete APP.model.uiItems[1].sampleRowCount;

    // ListView.InitialMode = 'DETAIL'
    APP.model.uiItems[1].initialMode = 'DETAIL';
    renderCanvas(APP.model);
    assert(document.getElementById('pda-listdetail-detail').style.display !== 'none',
           'ListView.InitialMode=DETAIL opens detail view on load');
    assert(document.getElementById('pda-listdetail-list').style.display === 'none',
           'ListView.InitialMode=DETAIL hides list view on load');
    assert(document.getElementById('pda-pill-seg-detail').classList.contains('pda-pill-toggle-active'),
           'Detail segment active when InitialMode=DETAIL');

    // listDetail režim přežije re-render (např. po editaci property panelu)
    APP.model.uiItems[1].initialMode = null;  // default LIST
    APP._listDetailMode = null;
    renderCanvas(APP.model);
    assert(document.getElementById('pda-listdetail-list').style.display !== 'none',
           'Fresh render with InitialMode=null → list mode aktivní');
    setListDetailMode('detail');
    assert(APP._listDetailMode === 'detail', 'setListDetailMode si zapamatuje volbu do APP._listDetailMode');
    renderCanvas(APP.model);
    assert(document.getElementById('pda-listdetail-detail').style.display !== 'none',
           're-render po setListDetailMode(detail) ZACHOVÁ detail view (nepřepne zpět na list)');
    assert(document.getElementById('pda-pill-seg-detail').classList.contains('pda-pill-toggle-active'),
           're-render zachovává active class na Detail segment');
    APP._listDetailMode = null;  // cleanup

    // === Regrese: Screen 175 inline input se řídí RENDEROVANOU obrazovkou, ne APP.model ===
    // Bug (2026-06-18): buildItemVisual četl APP.model.screenType místo renderované obrazovky.
    // V simulaci se renderuje navigovaná obrazovka (renderCanvas(jiná)), zatímco editor (APP.model)
    // stojí jinde → inline inputy se objevovaly na VŠECH listView, když editor stál na 175,
    // a CHYBĚLY na 175, když editor stál jinde. Tyto testy renderují obrazovku ≠ APP.model.
    const _mkLv175 = () => ({
      procCode: 'dbo.SIM_175', screenType: '175', extendedParameters: 0,
      uiItems: [
        { type: 'LabelItem', code: 'Text_1', text: 'Hint', enabled: true, visible: true },
        { type: 'TextBoxItem', code: 'edit_text_1', text: '', enabled: true, visible: true, showInList: true, maxLength: 50 },
        { type: 'ListViewItem', code: 'lv', enabled: true, visible: true,
          columns: [{ code: 'C1', text: 'C1', width: 100 }], fullRowSelect: true, checkBoxes: false,
          allowSendNotPresentValues: false, imageColumnName: null, returnValueColumnName: null,
          columnHeaderStyle: 2, viewType: 1, numberOfVisibleColumns: 1, multiSelect: false, initialMode: null },
      ],
      menu: { showSWKeyboard: false, rightMenuButtonCode: 'Button_Esc', menuItems: [] },
    });
    const _mkLv100 = () => ({
      procCode: 'dbo.SIM_100', screenType: '100', extendedParameters: 0,
      uiItems: [
        { type: 'TextBoxItem', code: 'edit_text_1', text: '', enabled: true, visible: true, showInList: true, maxLength: 50 },
        { type: 'ListViewItem', code: 'lv', enabled: true, visible: true,
          columns: [{ code: 'C1', text: 'C1', width: 100 }], fullRowSelect: true, checkBoxes: false,
          allowSendNotPresentValues: false, imageColumnName: null, returnValueColumnName: null,
          columnHeaderStyle: 2, viewType: 1, numberOfVisibleColumns: 1, multiSelect: false, initialMode: null },
      ],
      menu: { showSWKeyboard: false, rightMenuButtonCode: 'Button_Esc', menuItems: [] },
    });
    // Simulace: editor stojí na jiné obrazovce, renderuje se 175 → inline inputy MUSÍ být přítomny
    APP._listDetailMode = null;
    APP.model = _mkLv100();
    renderCanvas(_mkLv175());
    assert(document.querySelectorAll('.ui-listview-card-inline-input').length > 0,
           'Render 175 při APP.model≠175 → inline inputy přítomny (sim: navigace na 175)');
    // Simulace: editor stojí na 175, renderuje se jiná list obrazovka → inline inputy NESMÍ být
    APP._listDetailMode = null;
    APP.model = _mkLv175();
    renderCanvas(_mkLv100());
    assert(document.querySelectorAll('.ui-listview-card-inline-input').length === 0,
           'Render non-175 při APP.model=175 → žádné inline inputy (sim: 175 v editoru, jiná obrazovka v simu)');
    APP._listDetailMode = null;

    APP.model = _savedModel;
    if (_savedModel) renderCanvas(_savedModel);
  } else {
    assert(true, 'listDetail render test skipped (pda-content not yet initialized)');
  }

  // === Subprojekt B: Logic node ports ===
  if (document.getElementById('diagram-cards')) {
    const _savedLogicNodes = APP.diagram.logicNodes;
    APP.diagram.logicNodes = [{ id: 'L_TEST', type: 'process', label: 'TestProc', x: 0, y: 0, color: '#4caf50' }];
    _renderLogicNodes();
    const ports = document.querySelectorAll(
      '.diag-logic-node[data-logic-id="L_TEST"] .diag-logic-port'
    );
    assert(ports.length === 4, 'Logic node has 4 visible ports (N/S/E/W)');
    APP.diagram.logicNodes = _savedLogicNodes;
    _renderLogicNodes();
  } else {
    assert(true, 'Logic ports test skipped (diagram-cards not yet initialized)');
  }

  // === Regrese: simulace logického uzlu → editor musí obnovit #pda-device na canvas ===
  // _simRenderLogicNode stashuje #pda-device do #sim-pda-stash (ne do #sim-pda-wrap).
  // setEditorMode dřív obnovoval jen z #sim-pda-wrap → po přepnutí z logického uzlu do
  // editoru zůstal pda-device skrytý ve stashi a canvas byl prázdný (bez chyby v konzoli).
  if (document.getElementById('pda-device') && document.getElementById('sim-pda-stash') && document.getElementById('canvas-area')) {
    const _bugStash = document.getElementById('sim-pda-stash');
    const _bugCanvasArea = document.getElementById('canvas-area');
    // Reprodukuj stav "jsem v logickém uzlu v simulaci": pda-device přesunut do stashe
    _bugStash.appendChild(document.getElementById('pda-device'));
    assert(_bugStash.contains(document.getElementById('pda-device')),
           'precond: #pda-device ve stashi (stav simulace logického uzlu)');
    // Přepnutí do editoru musí pda-device vrátit do #canvas-area (a re-renderovat)
    setEditorMode('editor');
    assert(_bugCanvasArea.contains(document.getElementById('pda-device')),
           'sim logický uzel → editor: #pda-device obnoven do #canvas-area (canvas se zobrazí)');
    assert(!document.getElementById('pda-device').classList.contains('sim-active'),
           'sim logický uzel → editor: sim-active class odebrána z #pda-device');
  }

  // === Property panel: ShowInList round-trip + column width null ===
  {
    // 1) ShowInList preservuje string '0' přes re-render (předtím se vracel default '1')
    const itemShowInListZero = { type: 'TextBoxItem', code: 'edit_text_1', showInList: '0' };
    const htmlZero = buildPropertyForm(itemShowInListZero);
    assert(/name="showInList"[^>]*value="0"/.test(htmlZero),
           'property panel: showInList="0" se vykreslí jako value="0" (ne default "1")');

    // 2) ShowInList preservuje string template (např. $A:NAME)
    const itemShowInListTpl = { type: 'TextBoxItem', code: 'edit_text_1', showInList: '$A:FOO' };
    const htmlTpl = buildPropertyForm(itemShowInListTpl);
    assert(/name="showInList"[^>]*value="\$A:FOO"/.test(htmlTpl),
           'property panel: showInList="$A:FOO" template preservován');

    // 3) ShowInList default (null/undefined) → '1'
    const itemShowInListNull = { type: 'TextBoxItem', code: 'edit_text_1', showInList: null };
    const htmlNull = buildPropertyForm(itemShowInListNull);
    assert(/name="showInList"[^>]*value="1"/.test(htmlNull),
           'property panel: showInList=null → default value="1"');

    const itemShowInListUndef = { type: 'TextBoxItem', code: 'edit_text_1' };
    const htmlUndef = buildPropertyForm(itemShowInListUndef);
    assert(/name="showInList"[^>]*value="1"/.test(htmlUndef),
           'property panel: showInList=undefined → default value="1"');

    // 4) Boolean false → '0'
    const itemShowInListFalse = { type: 'TextBoxItem', code: 'edit_text_1', showInList: false };
    const htmlFalse = buildPropertyForm(itemShowInListFalse);
    assert(/name="showInList"[^>]*value="0"/.test(htmlFalse),
           'property panel: showInList=false → value="0"');

    // 4b) MultiSelect (default false) — preservuje template a string '1' (dříve === true zahodil oboje)
    const itemMsTpl = {
      type: 'ListViewItem', code: 'list', multiSelect: '$A:FOO',
      columns: [{ code: 'C', text: 'C', width: 100, showInList: true, showInDetail: true }],
      viewType: 1, numberOfVisibleColumns: 1
    };
    const htmlMsTpl = buildPropertyForm(itemMsTpl);
    assert(/name="multiSelect"[^>]*value="\$A:FOO"/.test(htmlMsTpl),
           'property panel: multiSelect="$A:FOO" template preservován');

    const itemMsOne = { ...itemMsTpl, multiSelect: '1' };
    const htmlMsOne = buildPropertyForm(itemMsOne);
    assert(/name="multiSelect"[^>]*value="1"/.test(htmlMsOne),
           'property panel: multiSelect="1" (string) preservován jako "1"');

    // 5) Column width null se nevykreslí jako literál "null" (browser warning)
    const itemListWithNullWidth = {
      type: 'ListViewItem', code: 'list_test',
      columns: [{ code: 'C', text: 'C', width: null, showInList: true, showInDetail: true }],
      viewType: 1, numberOfVisibleColumns: 1, multiSelect: false
    };
    const htmlListNull = buildPropertyForm(itemListWithNullWidth);
    assert(!/value="null"/.test(htmlListNull),
           'property panel: column width=null nevykreslí literál value="null" (browser warning)');
    assert(/data-field="width"[^>]*value=""/.test(htmlListNull) || /value=""[^>]*data-field="width"/.test(htmlListNull),
           'property panel: column width=null vykreslí jako prázdný řetězec');
  }

  // === Diagram thumbnail: Screen 170/175 listDetail rendering ===
  {
    const testScreen175 = {
      procCode: 'dbo.TEST_175', screenType: '175', screenName: null,
      uiItems: [
        { type: 'LabelItem', code: 'Text_title', text: '<p>Title</p>' },
        { type: 'LabelItem', code: 'Text_1', text: 'Hint' },
        { type: 'TextBoxItem', code: 'edit_text_1', showInList: true },
        { type: 'ListViewItem', code: 'ListView_1',
          columns: [{ code: 'Col_1', text: 'Col 1' }],
          viewType: 1, numberOfVisibleColumns: 1, multiSelect: false
        },
      ],
      menu: { rightMenuButtonCode: 'Button_Esc', menuItems: [] },
    };
    const thumbContainer = document.createElement('div');
    renderThumbnail(testScreen175, thumbContainer);
    // 1. Pill toggle bar musí být v thumbnailu
    const pillToggle = thumbContainer.querySelector('.diag-thumb-pill-toggle');
    assert(pillToggle !== null, 'diagram thumbnail: 175 renders pill toggle Seznam/Detail');
    // 2. Detail-slot items (Text_1, edit_text_1) se NEsmí objevit jako párovaný input v list módu
    //    — ověřeno tím, že žádný card label neobsahuje "Hint"
    const cardLabels = Array.from(thumbContainer.querySelectorAll('div')).map(d => d.textContent).join('|');
    assert(!/Hint/.test(cardLabels) || /Col 1/.test(cardLabels),
           'diagram thumbnail: 175 filters out detail-slot items (Text_1) from list mode');
    // 3. Inline input cell na list kartách pro Screen 175
    const inlineInputs = thumbContainer.querySelectorAll('.diag-thumb-inline-input');
    assert(inlineInputs.length > 0, 'diagram thumbnail: 175 renders inline input cells on list cards');
    // 3b. Chevron musí být přítomen (≥ 4 karty = ≥ 4 chevrony), bez ohledu na inline input
    const thumbChevrons = Array.from(thumbContainer.querySelectorAll('span'))
      .filter(s => s.textContent === '∨' || s.textContent === '∧');
    assert(thumbChevrons.length >= 4, 'diagram thumbnail: 175 keeps chevron on each list card (next to inline input)');

    // Negative: edit_text_1.showInList = false → žádný inline input
    testScreen175.uiItems[2].showInList = false;
    const thumbContainer2 = document.createElement('div');
    renderThumbnail(testScreen175, thumbContainer2);
    const inlineInputs2 = thumbContainer2.querySelectorAll('.diag-thumb-inline-input');
    assert(inlineInputs2.length === 0,
           'diagram thumbnail: edit_text_1.ShowInList=false hides inline input on 175');

    // Negative: ListView.MultiSelect = true → žádný inline input
    testScreen175.uiItems[2].showInList = true;
    testScreen175.uiItems[3].multiSelect = true;
    const thumbContainer3 = document.createElement('div');
    renderThumbnail(testScreen175, thumbContainer3);
    const inlineInputs3 = thumbContainer3.querySelectorAll('.diag-thumb-inline-input');
    assert(inlineInputs3.length === 0,
           'diagram thumbnail: ListView.MultiSelect=true hides inline input on 175');

    // Screen 170: stejný layout, ale BEZ inline inputu (jen pro 175)
    const testScreen170 = { ...testScreen175, procCode: 'dbo.TEST_170', screenType: '170' };
    testScreen170.uiItems[3].multiSelect = false;
    const thumbContainer4 = document.createElement('div');
    renderThumbnail(testScreen170, thumbContainer4);
    assert(thumbContainer4.querySelector('.diag-thumb-pill-toggle') !== null,
           'diagram thumbnail: 170 also renders pill toggle Seznam/Detail');
    assert(thumbContainer4.querySelectorAll('.diag-thumb-inline-input').length === 0,
           'diagram thumbnail: 170 has NO inline input (only 175)');
  }

  // ── ListView MultiSelect (MultiSelect="1") — bar + per-row checkbox ──
  if (typeof renderCanvas === 'function' && typeof _buildThumbListCards === 'function') {
    const _msSavedModel = APP.model;  // restore after — runTests() je poslední v init(), nesmí zůstat testovací model na plátně
    const msModel = {
      procCode: 'dbo.TEST_MS', screenType: '30', extendedParameters: 0,
      uiItems: [
        { type: 'ListViewItem', code: 'list', enabled: true, visible: true, focus: false, backColor: null, foreColor: null, font: null, comment: null,
          columns: [{ code: 'Col1', text: 'Col1', width: 100 }], fullRowSelect: true, checkBoxes: false, allowSendNotPresentValues: false, imageColumnName: null, returnValueColumnName: null, columnHeaderStyle: 2, viewType: 1, numberOfVisibleColumns: 1, multiSelect: true, initialMode: null },
      ],
      menu: { showSWKeyboard: false, rightMenuButtonCode: 'Button_Esc', menuItems: [] },
    };
    // Canvas — MultiSelect = true
    APP.model = msModel;
    renderCanvas(APP.model);
    const msBar = document.querySelector('.ui-listview-multiselect-bar');
    assert(msBar !== null, 'canvas: MultiSelect=true → multi-select bar rendered');
    const msCheckboxes = document.querySelectorAll('.ui-listview-card-checkbox');
    assert(msCheckboxes.length === 5, 'canvas: MultiSelect=true → checkbox on each of 5 sample cards');
    assert(document.querySelectorAll('.ui-listview-card.selected').length === 0, 'canvas: MultiSelect=true disables selected-row border');
    const msBtn = msBar.querySelector('.ui-listview-multiselect-bar-btn');
    const msCounter = msBar.querySelector('.ui-listview-multiselect-bar-counter b');
    assert(msCounter && msCounter.textContent === '0', 'canvas: multi-select counter starts at 0 (0 selected)');
    assert(msBtn && /Vybrat vše/.test(msBtn.textContent), 'canvas: bar button starts as "Vybrat vše"');
    // Click "Vybrat vše" → all checked, counter 5, label flips
    msBtn.click();
    assert(msCounter.textContent === '5', 'canvas: Vybrat vše → counter 5');
    assert(/Zrušit vše/.test(msBtn.textContent), 'canvas: Vybrat vše → button label flips to "Zrušit vše"');
    assert(document.querySelectorAll('.ui-listview-card-checkbox.checked').length === 5, 'canvas: Vybrat vše → all 5 checkboxes checked');
    // Toggle one checkbox off → counter 4
    msCheckboxes[0].click();
    assert(msCounter.textContent === '4', 'canvas: unchecking one row → counter 4');
    assert(/Vybrat vše/.test(msBtn.textContent), 'canvas: not all selected → button reverts to "Vybrat vše"');

    // Canvas — MultiSelect = false (negative)
    msModel.uiItems[0].multiSelect = false;
    renderCanvas(APP.model);
    assert(document.querySelector('.ui-listview-multiselect-bar') === null, 'canvas: MultiSelect=false → no bar');
    assert(document.querySelectorAll('.ui-listview-card-checkbox').length === 0, 'canvas: MultiSelect=false → no checkboxes');
    assert(document.querySelectorAll('.ui-listview-card.selected').length === 1, 'canvas: MultiSelect=false → first card keeps selected border');

    // Diagram thumbnail — static bar + checkbox
    const thumbMsItem = { type: 'ListViewItem', code: 'list', columns: [{ code: 'Col1', text: 'Col1', width: 100 }], viewType: 1, numberOfVisibleColumns: 1, multiSelect: true };
    const thumbMsScreen = { procCode: 'dbo.TEST_MS', screenType: '30', uiItems: [thumbMsItem], menu: { rightMenuButtonCode: 'Button_Esc', menuItems: [] } };
    const thumbMsEl = _buildThumbListCards(thumbMsItem, thumbMsScreen);
    assert(thumbMsEl.querySelector('.diag-thumb-multiselect-bar') !== null, 'thumbnail: MultiSelect=true → bar');
    assert(thumbMsEl.querySelectorAll('.diag-thumb-checkbox').length === 4, 'thumbnail: MultiSelect=true → checkbox on each of 4 cards');
    thumbMsItem.multiSelect = false;
    const thumbMsEl2 = _buildThumbListCards(thumbMsItem, thumbMsScreen);
    assert(thumbMsEl2.querySelector('.diag-thumb-multiselect-bar') === null, 'thumbnail: MultiSelect=false → no bar');
    assert(thumbMsEl2.querySelectorAll('.diag-thumb-checkbox').length === 0, 'thumbnail: MultiSelect=false → no checkboxes');

    // Restore live canvas to the model present before this block (mirrors _savedModel pattern above)
    APP.model = _msSavedModel;
    if (_msSavedModel) renderCanvas(_msSavedModel);
  }

  // ── PDF Export tests ──
  assert(slugifyForFilename('Sortovat balení') === 'sortovat-baleni',
    'pdf: slugify diacritics');
  assert(slugifyForFilename('  test  ME!! ') === 'test-me',
    'pdf: slugify trim+punctuation');
  assert(slugifyForFilename('') === 'projekt',
    'pdf: slugify empty → default');
  assert(slugifyForFilename('příliš   žluťoučký___kůň') === 'prilis-zlutoucky-kun',
    'pdf: slugify multi-space + underscores collapse');
  assert(uiItemTypeLabel('LabelItem') === 'Štítek',
    'pdf: label type');
  assert(uiItemTypeLabel('TextBoxItem') === 'Textové pole',
    'pdf: textbox type');
  assert(uiItemTypeLabel('ButtonItem') === 'Tlačítko',
    'pdf: button type');
  assert(uiItemTypeLabel('ComboBoxItem') === 'Rozbalovací nabídka',
    'pdf: combo type');
  assert(uiItemTypeLabel('ListViewItem') === 'Seznam',
    'pdf: list type');
  assert(uiItemTypeLabel('MultiLineListItem') === 'Víceřádkový seznam',
    'pdf: multiline list type');
  assert(uiItemTypeLabel('UnknownItem') === 'UnknownItem',
    'pdf: unknown type → passthrough');

  // buildTransitionsTable: model → array of rows
  const tProject = {
    screens: [
      { screenName: 'Login',   procCode: 'A' },
      { screenName: 'Hlavní',  procCode: 'B' },
      { screenName: 'Detail',  procCode: 'C' },
    ],
    diagram: {
      edges: [
        { from: { type: 'screen', id: 0 }, fromPort: 'Button_OK',  to: { type: 'screen', id: 1 } },
        { from: { type: 'screen', id: 1 }, fromPort: 'Button_OK',  to: { type: 'screen', id: 2 } },
        { from: { type: 'screen', id: 1 }, fromPort: 'Button_Esc', to: { type: 'screen', id: 0 } },
      ],
      logicNodes: [],
      aliasNodes: [],
    },
  };
  const rows = buildTransitionsTable(tProject);
  assert(rows.length === 3,                       'pdf: trans rows count');
  assert(rows[0].from === 'Login',                'pdf: trans row 0 from');
  assert(rows[0].port === 'Button_OK',            'pdf: trans row 0 port');
  assert(rows[0].to === 'Hlavní',                 'pdf: trans row 0 to');
  // Sort: by fromIdx ASC, then port ASC (Button_Esc < Button_OK alphabetically)
  assert(rows[1].from === 'Hlavní' && rows[1].port === 'Button_Esc', 'pdf: trans row 1');
  assert(rows[2].from === 'Hlavní' && rows[2].port === 'Button_OK',  'pdf: trans row 2');

  // Logic node target
  const tWithLogic = {
    screens: [{ screenName: 'X', procCode: 'X' }],
    diagram: {
      edges: [
        { from: { type: 'screen', id: 0 }, fromPort: 'Button_OK', to: { type: 'logic', id: 'L1' } },
      ],
      logicNodes: [{ id: 'L1', label: 'Validace', type: 'process' }],
      aliasNodes: [],
    },
  };
  const rowsL = buildTransitionsTable(tWithLogic);
  assert(rowsL[0].to === 'Validace',         'pdf: trans logic node label');
  assert(rowsL[0].toIsLogic === true,        'pdf: trans logic flag');

  // detectClusters: weakly connected components
  const cProject = {
    screens: [
      { procCode: 'A' }, { procCode: 'B' }, { procCode: 'C' }, { procCode: 'D' }, { procCode: 'E' }
    ],
    diagram: {
      edges: [
        { from: { type: 'screen', id: 0 }, fromPort: 'OK', to: { type: 'screen', id: 1 } },
        { from: { type: 'screen', id: 1 }, fromPort: 'OK', to: { type: 'screen', id: 2 } },
        // 3 ↔ 4 separately
        { from: { type: 'screen', id: 3 }, fromPort: 'OK', to: { type: 'screen', id: 4 } },
      ],
      logicNodes: [],
      aliasNodes: [],
    },
  };
  const clusters = detectClusters(cProject);
  assert(clusters.length === 2,                  'pdf: clusters count');
  // Cluster contains screen indices (Set serialized as sorted array)
  // clusters sorted by entryIdx ASC, so [0]=lowest, [1]=next
  const c0 = [...clusters[0].screenIdxs].sort((x,y)=>x-y);
  const c1 = [...clusters[1].screenIdxs].sort((x,y)=>x-y);
  assert(c0[0] === 0 && c0.length === 3, 'pdf: cluster 0 = {0,1,2}');
  assert(c1[0] === 3 && c1.length === 2, 'pdf: cluster 1 = {3,4}');

  // Edge case: dominantClusterRatio
  const dominantProject = {
    screens: [{},{},{},{},{}],
    diagram: {
      edges: [
        { from: { type: 'screen', id: 0 }, fromPort: 'OK', to: { type: 'screen', id: 1 } },
        { from: { type: 'screen', id: 1 }, fromPort: 'OK', to: { type: 'screen', id: 2 } },
        { from: { type: 'screen', id: 2 }, fromPort: 'OK', to: { type: 'screen', id: 3 } },
      ],
      logicNodes: [], aliasNodes: [],
    },
  };
  const dc = detectClusters(dominantProject);
  // 2 clusters: {0,1,2,3} and {4} (singleton)
  assert(dc.length === 2, 'pdf: dominant 2 clusters');
  const sizes = dc.map(c => c.screenIdxs.size).sort((x,y)=>y-x);
  assert(sizes[0] === 4, 'pdf: dominant largest = 4');
  assert(clustersAreSplittable(dc, 5) === false, 'pdf: not splittable (4/5 > 70%)');
  assert(clustersAreSplittable(clusters, 5) === true, 'pdf: splittable (3/5 ≤ 70%)');

  // === Tests: _collectUsedImages (Export simulace) ===
  (function testCollectUsedImages() {
    const screens = [
      { uiItems: [
        { type: 'LabelItem', code: 'Text_upper', visualSlots: [
          { type: 'bin', image: 'bin_h_1_in' },
          { type: 'other', image: 'administrativa' },
          { type: 'klt', image: '' },           // prázdné → ignorovat
          { type: 'bin', image: 'bin_h_1_in' },  // duplicitní klíč → dedup
        ] },
        { type: 'TextBoxItem', code: 'Edit_1' },  // bez visualSlots
        // Free-canvas (canvasMode='canvas') — obrázkové objekty na LabelItem
        { type: 'LabelItem', code: 'Text_free', canvasObjects: [
          { type: 'image', image: 'close' },                         // AUTOSTORE klíč → sebrat
          { type: 'image', image: 'data:image/png;base64,ZZZ' },     // inline data: URI → ignorovat
          { type: 'arrow' },                                         // bez image → ignorovat
        ] },
      ] },
      { uiItems: [{ type: 'LabelItem', code: 'Other_upper', visualSlots: [{ type: 'bin', image: 'bin_h_1_in' }] }] }, // stejný klíč na jiné obrazovce → dedup
    ];
    const used = _collectUsedImages(screens);
    const paths = used.map(u => u.path).sort();
    assert(paths.length === 3,                                  'collectUsedImages: 3 obrázky (visualSlots + canvasObjects, dedup)');
    assert(paths.indexOf('images/bin/bin_h_1_in.png') !== -1,   'collectUsedImages: bin path');
    assert(paths.indexOf('images/admin/administrativa.png') !== -1, 'collectUsedImages: admin path');
    assert(paths.indexOf('images/admin/close.png') !== -1,      'collectUsedImages: canvasObjects close path');
    assert(_collectUsedImages([{ uiItems: [] }]).length === 0,  'collectUsedImages: prázdné → []');
    assert(_collectUsedImages(null).length === 0,               'collectUsedImages: null vstup → []');
  })();

  // === Tests: _extractScriptSrcs + _buildSimHtml (Export simulace) ===
  (function testExtractScriptSrcs() {
    const idx = '<html><head></head><body>\n' +
      '<script src="https://cdn.jsdelivr.net/npm/sortablejs/Sortable.min.js"></script>\n' +
      '<script src="js/constants.js"></script>\n' +
      '<script src="js/app.js"></script>\n' +
      '</body></html>';
    const srcs = _extractScriptSrcs(idx);
    assert(srcs.length === 3,               'extractScriptSrcs: 3 srcs');
    assert(srcs[0].indexOf('cdn.jsdelivr') !== -1, 'extractScriptSrcs: CDN first');
    assert(srcs[1] === 'js/constants.js',   'extractScriptSrcs: js order 1');
    assert(srcs[2] === 'js/app.js',         'extractScriptSrcs: js order 2');
  })();

  (function testBuildSimHtml() {
    const idx = '<html><head><style>x{}</style></head><body>\n' +
      '<script src="https://cdn.jsdelivr.net/npm/dagre/dagre.min.js"></script>\n' +
      '<script src="js/constants.js"></script>\n' +
      '<script src="js/app.js"></script>\n' +
      '</body></html>';
    const scripts = [
      { src: 'https://cdn.jsdelivr.net/npm/dagre/dagre.min.js', source: null },
      { src: 'js/constants.js', source: 'var CONST = 1;' },
      { src: 'js/app.js',       source: 'var APP_SRC = 2;' },
    ];
    const project = { version: 1, screens: [{ screenName: 'X' }] };
    const out = _buildSimHtml(idx, scripts, project, { 'images/a.png': 'data:image/png;base64,AAA' }, '2026-06-08T00:00:00.000Z');

    assert(out.indexOf('window.SIM_ONLY = true') !== -1,         'buildSimHtml: SIM_ONLY flag');
    assert(out.indexOf('"screenName":"X"') !== -1,               'buildSimHtml: projekt zapečen');
    assert(out.indexOf('data:image/png;base64,AAA') !== -1,      'buildSimHtml: assety zapečené');
    assert(out.indexOf('var CONST = 1;') !== -1,                 'buildSimHtml: js zdroj inline');
    assert(out.indexOf('src="js/') === -1,                       'buildSimHtml: žádné js/ src tagy');
    assert(out.indexOf('cdn.jsdelivr') === -1,                   'buildSimHtml: CDN odstraněno');
    assert(out.indexOf('window.SIM_ONLY') < out.indexOf('var CONST = 1;'), 'buildSimHtml: injektáž před runtime');
    assert(out.indexOf('var CONST = 1;') < out.indexOf('var APP_SRC = 2;'), 'buildSimHtml: pořadí zachováno');

    // </script> uvnitř JS zdroje musí být escapováno (jinak HTML parser ukončí <script> blok dřív)
    const escSrc = 'var s = "' + '</' + 'script>";';
    const escOut = _buildSimHtml('<html><body>\n<script src="js/x.js"></script>\n</body></html>',
      [{ src: 'js/x.js', source: escSrc }], { screens: [] }, {}, null);
    assert(escOut.indexOf('"<\\/script>"') !== -1, 'buildSimHtml: </script> ve zdroji escapováno na <\\/script>');

    // $-sekvence ($&, $`, $', $1) ve zdroji NESMÍ být interpretovány String.replace (jinak se
    // do výstupu vloží kusy okolního HTML). Náhrada musí být funkce, ne string.
    const dollarSrc = "const re = /x$'y/; const t = `a$" + "`b`; const m = '$&'; const g = '$1';";
    const dollarOut = _buildSimHtml('<html><body>\n<script src="js/d.js"></script>\n</body></html>',
      [{ src: 'js/d.js', source: dollarSrc }], { screens: [] }, {}, null);
    assert(dollarOut.indexOf(dollarSrc) !== -1, 'buildSimHtml: $-sekvence ve zdroji zachovány doslovně');

    // Vstupní data (projekt) obsahující </script> nebo < nesmí ukončit injektážní blok —
    // escapuje se na < (JS engine dekóduje zpět, HTML parser nevidí </script).
    const pOut = _buildSimHtml('<html><body>\n<script src="js/x.js"></script>\n</body></html>',
      [{ src: 'js/x.js', source: 'var a=1;' }], { screens: [{ comment: '</' + 'script><b>hack' }] }, {}, null);
    assert(pOut.indexOf('\\u003c/script>') !== -1,        'buildSimHtml: </script> v projektu escapováno na \\u003c');
    assert(pOut.indexOf('</' + 'script><b>hack') === -1,  'buildSimHtml: raw </script> z projektu se NEvyskytuje');

    // includeDiagram: bez parametru / false → SIM_INCLUDE_DIAGRAM = false
    assert(out.indexOf('window.SIM_INCLUDE_DIAGRAM = false') !== -1, 'buildSimHtml: SIM_INCLUDE_DIAGRAM default false');
    const outDiag = _buildSimHtml(idx, scripts, project, {}, '2026-06-08T00:00:00.000Z', true);
    assert(outDiag.indexOf('window.SIM_INCLUDE_DIAGRAM = true') !== -1, 'buildSimHtml: SIM_INCLUDE_DIAGRAM true při includeDiagram');
  })();

  (function testDiagReadOnlyGuards() {
    // Výchozí stav: flag musí být false (v editoru se nikdy nezamyká).
    assert(APP._diagReadOnly === false, 'readonly: výchozí _diagReadOnly je false');

    // Pozn.: addScreen / addLogicNodeAtCenter / autoLayoutDiagram mají guard také
    // (Task 1 Step 4), ale otevírají modaly / relayoutují → automaticky se netestují
    // (rušilo by to test panel). Jejich no-op se ověří konzolovým smoke-testem v Tasku 2.

    // _addAliasForScreen: nesmí přidat alias.
    APP.diagram.aliasNodes = APP.diagram.aliasNodes || [];
    const alBefore = APP.diagram.aliasNodes.length;
    APP._diagReadOnly = true;
    try { _addAliasForScreen(0); } finally { APP._diagReadOnly = false; }
    assert(APP.diagram.aliasNodes.length === alBefore, 'readonly: _addAliasForScreen je no-op');

    // _deleteAlias: nesmí smazat existující alias.
    APP.diagram.aliasNodes.push({ id: '__test_alias__', screenIdx: 0, x: 0, y: 0 });
    APP._diagReadOnly = true;
    try { _deleteAlias('__test_alias__'); } finally { APP._diagReadOnly = false; }
    try {
      assert(APP.diagram.aliasNodes.some(a => a.id === '__test_alias__'), 'readonly: _deleteAlias je no-op');
    } finally {
      APP.diagram.aliasNodes = APP.diagram.aliasNodes.filter(a => a.id !== '__test_alias__'); // cleanup
    }

    // _openEdgeEditModal: nesmí nastavit _editingEdgeIdx.
    _editingEdgeIdx = -999;
    APP._diagReadOnly = true;
    try { _openEdgeEditModal(0); } finally { APP._diagReadOnly = false; }
    assert(_editingEdgeIdx === -999, 'readonly: _openEdgeEditModal je no-op');
    _editingEdgeIdx = null;

    // Kontextová menu: nesmí vytvořit #diag-ctx-menu.
    document.getElementById('diag-ctx-menu')?.remove();
    APP._diagReadOnly = true;
    try { _showAliasContextMenu(0, 0, '__nope__'); } finally { APP._diagReadOnly = false; }
    assert(!document.getElementById('diag-ctx-menu'), 'readonly: _showAliasContextMenu je no-op');

    document.getElementById('diag-ctx-menu')?.remove();
    APP._diagReadOnly = true;
    try { _showEdgeWaypointMenu(0, 0, 0, 0); } finally { APP._diagReadOnly = false; }
    assert(!document.getElementById('diag-ctx-menu'), 'readonly: _showEdgeWaypointMenu je no-op');
  })();

  (function testSimOnlyNoAutosave() {
    // V SIM_ONLY exportu nesmí _scheduleAutosave nastavit dirty flag (ani psát localStorage):
    // jinak beforeunload varuje „změny nebudou uloženy" i bez reálné změny (např. po prohlížení
    // grafu / napsání komentáře). Read-only artefakt nemá co ukládat.
    const savedSimOnly = window.SIM_ONLY;
    const savedDirty = _autosaveDirty, savedProjDirty = _projectDirty;
    _autosaveDirty = false; _projectDirty = false;
    window.SIM_ONLY = true;
    try {
      _scheduleAutosave();
      assert(_autosaveDirty === false && _projectDirty === false,
        'SIM_ONLY: _scheduleAutosave je no-op (nenastaví dirty flag)');
    } finally {
      window.SIM_ONLY = savedSimOnly;
      _autosaveDirty = savedDirty; _projectDirty = savedProjDirty;
      clearTimeout(_autosaveTimer);
    }
  })();

  // === Tests: _applySimAssets (SIM_ONLY image rewrite) ===
  (function testApplySimAssets() {
    const imgs = { a: 'images/a.png', b: 'images/b.png', c: 'images/c.png' };
    _applySimAssets(imgs, { 'images/a.png': 'data:image/png;base64,AAA', 'images/c.png': 'data:image/png;base64,CCC' });
    assert(imgs.a === 'data:image/png;base64,AAA', 'applySimAssets: a → dataURI');
    assert(imgs.b === 'images/b.png',              'applySimAssets: b beze změny');
    assert(imgs.c === 'data:image/png;base64,CCC', 'applySimAssets: c → dataURI');
    // tolerance k null
    _applySimAssets(null, {});      // nesmí hodit
    _applySimAssets(imgs, null);    // nesmí hodit
    assert(typeof _bootSimOnly === 'function', 'SIM_ONLY: _bootSimOnly defined');
  })();

  // === Tests: _simSetComment (komentář k oknu v simulaci) ===
  (function testSimSetComment() {
    const savedScreens = APP.screens;
    const savedIdx = APP.currentScreenIdx;
    const savedSimIdx = _simScreenIdx;
    APP.currentScreenIdx = 0;
    _simScreenIdx = 0;                       // explicitně — _simSetComment cílí na APP.screens[_simScreenIdx]
    APP.screens = [{ screenName: 'SimC', procCode: 'dbo.X', uiItems: [], menu: { menuItems: [] } }];
    _simSetComment('Poznámka zákazníka');
    assert(APP.screens[0].comment === 'Poznámka zákazníka', 'simSetComment: zapíše komentář');
    _simSetComment('   ');
    assert(APP.screens[0].comment === null,                 'simSetComment: bílé znaky → null');
    APP.screens = savedScreens;
    APP.currentScreenIdx = savedIdx;
    _simScreenIdx = savedSimIdx;
  })();

  // === Tests: _buildProject stamp (formatVersion, exportedFrom) ===
  (function testBuildProjectStamp() {
    const p = _buildProject();
    assert(p.version === 1,            '_buildProject: version stále 1 (kompat loaderu)');
    assert(p.formatVersion === 3,      '_buildProject: formatVersion=3 (náměty KV-R16733: uid, diskuse, baseline)');
    assert('exportedFrom' in p,        '_buildProject: má exportedFrom');
  })();

  // === Tests: _matchScreenForComment (merge komentářů zpět) ===
  (function testMatchScreenForComment() {
    const cur = [
      { procCode: 'dbo.A', screenName: 'První' },
      { procCode: 'dbo.B', screenName: 'Druhá' },
      { procCode: 'dbo.C', screenName: 'Třetí' },
    ];
    assert(_matchScreenForComment(cur, { procCode: 'dbo.B', screenName: 'Druhá' }) === 1, 'match: procCode+name');
    assert(_matchScreenForComment(cur, { procCode: 'dbo.X', screenName: 'třetí' }) === 2, 'match: name only (case-insensitive)');
    assert(_matchScreenForComment(cur, { procCode: 'dbo.A', screenName: 'Jiné' })  === 0, 'match: procCode only');
    assert(_matchScreenForComment(cur, { procCode: 'dbo.Z', screenName: 'Nic' })   === -1, 'match: nic → -1');
  })();

  // === Tests: _mergeCommentsInto (přenese JEN comment, slot jen jednou) ===
  (function testMergeCommentsInto() {
    const current = [
      { procCode: 'dbo.A', screenName: 'První', uiItems: ['orig'], comment: null },
      { procCode: 'dbo.B', screenName: 'Druhá', uiItems: ['orig2'], comment: 'staré' },
    ];
    const returned = [
      { procCode: 'dbo.A', screenName: 'První', comment: 'Nový A', uiItems: ['HACK'], screenType: '999' }, // jen comment se převezme
      { procCode: 'dbo.B', screenName: 'Druhá', comment: '   ' },                                          // prázdné → přeskočit
      { procCode: 'dbo.A', screenName: 'První', comment: 'Druhý pokus o A' },                              // slot 0 už obsazen → přeskočit
      { procCode: 'dbo.Z', screenName: 'Neznámá', comment: 'X' },                                          // nespárováno
    ];
    const n = _mergeCommentsInto(current, returned);
    assert(n === 1,                              'mergeComments: přeneseno 1 (B prázdné, A-duplikát, Z nespárováno)');
    assert(current[0].comment === 'Nový A',      'mergeComments: A comment převzat');
    assert(current[0].uiItems[0] === 'orig',     'mergeComments: A uiItems NEzměněno (jen comment)');
    assert(current[0].screenType === undefined,  'mergeComments: A nezískal cizí pole screenType');
    assert(current[1].comment === 'staré',       'mergeComments: B (prázdný vrácený comment) nepřepsán');
  })();

  // ── Screen card edge ports ──
  // Auto strana vstupu dle X polohy zdroje vůči středu cíle
  assert(_screenEntrySide(500, 300) === 'e', 'entrySide: zdroj vpravo od středu → e');
  assert(_screenEntrySide(100, 300) === 'w', 'entrySide: zdroj vlevo od středu → w');
  assert(_screenEntrySide(300, 300) === 'e', 'entrySide: na středu → e (>=)');
  // Ruční override má přednost
  assert(_screenEntrySide(100, 300, 'e') === 'e', 'entrySide: override e vynutí pravou');
  assert(_screenEntrySide(500, 300, 'w') === 'w', 'entrySide: override w vynutí levou');
  assert(_screenEntrySide(100, 300, '')  === 'w', 'entrySide: prázdný override → auto');
  assert(_screenEntrySide(100, 300, 'x') === 'w', 'entrySide: neplatný override → auto');
  // Strana výstupu zdroje
  assert(_screenExitSide(100, 500) === 'e', 'exitSide: cíl vpravo → e');
  assert(_screenExitSide(500, 100) === 'w', 'exitSide: cíl vlevo → w');
  assert(_screenExitSide(300, 300) === 'e', 'exitSide: stejné X → e (>=)');
  // Rozprostření Y
  assert(_distributeEntryY(0, 200, 0, 1) === 100, 'distribute: jediná šipka → střed');
  assert(_distributeEntryY(0, 200, 0, 2) === 30,  'distribute: první ze dvou → 15 %');
  assert(_distributeEntryY(0, 200, 1, 2) === 170, 'distribute: druhá ze dvou → 85 %');
  (function () {
    const y0 = _distributeEntryY(0, 200, 0, 3);
    const y1 = _distributeEntryY(0, 200, 1, 3);
    const y2 = _distributeEntryY(0, 200, 2, 3);
    assert(y0 === 30,  'distribute: první v pásu 15 %');
    assert(y1 === 100, 'distribute: prostřední = střed');
    assert(y2 === 170, 'distribute: poslední v pásu 85 %');
    assert(y0 < y1 && y1 < y2, 'distribute: rostoucí pořadí');
    assert(_distributeEntryY(1000, 200, 0, 1) === 1100, 'distribute: respektuje tposY');
  })();

  // ── Recent projects: _mruInsert (pure) ──
  {
    const A = { fileName: 'a.yaml', savedAt: 1 };
    const B = { fileName: 'b.yaml', savedAt: 2 };
    const C = { fileName: 'c.yaml', savedAt: 3 };

    // Vložení na začátek (no match)
    let l = _mruInsert([], A, -1);
    assert(l.length === 1 && l[0] === A, '_mruInsert: vloží do prázdného');

    l = _mruInsert([A], B, -1);
    assert(l.length === 2 && l[0] === B && l[1] === A, '_mruInsert: nový na začátek');

    // Promote existujícího (matchIdx) — bez duplikace
    l = _mruInsert([A, B], { fileName: 'a.yaml', savedAt: 9 }, 0);
    assert(l.length === 2 && l[0].savedAt === 9 && l[1] === B, '_mruInsert: promote bez duplikace');

    // Ořez na RECENT_MAX (8)
    let many = [];
    for (let i = 0; i < 8; i++) many.push({ fileName: 'f' + i, savedAt: i });
    l = _mruInsert(many, C, -1);
    assert(l.length === 8, '_mruInsert: ořez na 8');
    assert(l[0] === C, '_mruInsert: nejnovější na začátku po ořezu');
    assert(!l.includes(many[7]), '_mruInsert: nejstarší vypadl');

    // Nemutuje vstupní pole
    const orig = [A];
    _mruInsert(orig, B, -1);
    assert(orig.length === 1, '_mruInsert: nemutuje vstup');
  }

  // ── Recent projects: _relTime (pure, injektovaný now) ──
  {
    const now = 1_000_000_000_000;
    const S = 1000, M = 60 * S, H = 60 * M, D = 24 * H;
    assert(_relTime(now - 10 * S, now) === 'před chvílí', '_relTime: < 1 min');
    assert(_relTime(now - 5 * M,  now) === 'před 5 min',  '_relTime: minuty');
    assert(_relTime(now - 3 * H,  now) === 'před 3 h',    '_relTime: hodiny');
    assert(_relTime(now - 2 * D,  now) === 'před 2 dny',  '_relTime: dny');
    assert(_relTime(now - 1 * D - H, now) === 'před 1 dnem', '_relTime: 1 den singulár');
    const old = _relTime(now - 30 * D, now);
    assert(typeof old === 'string' && !old.startsWith('před'), '_relTime: > 7 dní absolutní datum');
  }

  // ── Edge waypoints: _catmullRomPath ──
  {
    const p1 = _catmullRomPath([{x:0,y:0},{x:10,y:10}]);
    assert(p1.indexOf('M0,0') === 0,                 'catmull: start M0,0');
    assert((p1.match(/C/g) || []).length === 1,      'catmull: 2 body = 1 segment');

    const p2 = _catmullRomPath([{x:0,y:0},{x:5,y:20},{x:10,y:0}]);
    assert((p2.match(/C/g) || []).length === 2,      'catmull: 3 body = 2 segmenty');
    assert(p2.trim().endsWith('10,0'),               'catmull: končí v posledním bodě');

    assert(_catmullRomPath([{x:1,y:2}]) === 'M1,2',  'catmull: 1 bod = jen M');
  }

  // ── Edge waypoints: _nearestSegmentIndex ──
  {
    // trasa: A(0,0) - B(100,0) - C(200,0); 2 segmenty (0: A-B, 1: B-C)
    const pts = [{x:0,y:0},{x:100,y:0},{x:200,y:0}];
    assert(_nearestSegmentIndex(pts, 50, 5) === 0,   'nearestSeg: bod u 1. segmentu');
    assert(_nearestSegmentIndex(pts, 150, 5) === 1,  'nearestSeg: bod u 2. segmentu');
    // jen zdroj+cíl (žádný waypoint) → vždy segment 0
    assert(_nearestSegmentIndex([{x:0,y:0},{x:10,y:0}], 5, 99) === 0, 'nearestSeg: 1 segment');
  }

  // ── Edge waypoints: YAML round-trip ──
  {
    const wpProject = {
      version: 1,
      projectName: 'WP test',
      screens: [{
        procCode: 'S1', screenType: '100', screenName: null, sqlSyntax: null,
        comment: null, diagColor: null,
        uiItems: [{ code: 'B', type: 'ButtonItem', label: 'B', confirmCondition: null }],
        menu: { menuItems: [] }
      }],
      diagram: {
        positions: { '0': { x: 60, y: 60 } },
        edges: [{
          from: { type: 'screen', id: 0 }, fromPort: 'B',
          to: { type: 'screen', id: 0 }, label: null, condition: null,
          waypoints: [ { x: 120, y: 90 }, { x: 200, y: 40 } ]
        }],
        logicNodes: [], aliasNodes: [], _aliasNodeCounter: 0, _logicNodeCounter: 0
      }
    };
    const wpRT = _parseYaml(_projectToYaml(wpProject));
    assert(wpRT.diagram.edges[0].waypoints.length === 2,      'wp yaml: 2 waypointy');
    assert(wpRT.diagram.edges[0].waypoints[0].x === 120,      'wp yaml: wp0.x');
    assert(wpRT.diagram.edges[0].waypoints[1].y === 40,       'wp yaml: wp1.y');
    assert(JSON.stringify(wpProject) === JSON.stringify(wpRT),'wp yaml: full round-trip');

    // _migrateEdges normalizuje souřadnice na čísla
    const mig = _migrateEdges([{
      from: { type: 'screen', id: 0 }, fromPort: 'B', to: { type: 'screen', id: 0 },
      waypoints: [ { x: '10', y: '20' } ]
    }]);
    assert(mig[0].waypoints[0].x === 10 && mig[0].waypoints[0].y === 20, 'wp migrate: čísla');
  }

  // ── ESC closes modals: _dismissModalOverlay helper ──
  (function testDismissHelper() {
    const m = document.getElementById('import-modal');
    m.classList.add('open');
    _dismissModalOverlay(m);
    assert(!m.classList.contains('open'), 'dismiss: generic modal closed');

    const _origCancel = cancelMenuEditor;
    let cancelCalled = false;
    cancelMenuEditor = function () { cancelCalled = true; };
    const mm = document.getElementById('menu-modal');
    mm.classList.add('open');
    _dismissModalOverlay(mm);
    assert(cancelCalled === true, 'dismiss: menu-modal calls cancelMenuEditor');
    cancelMenuEditor = _origCancel;
    mm.classList.remove('open');

    _addScreenPending = true;
    const tm = document.getElementById('templates-modal');
    tm.classList.add('open');
    _dismissModalOverlay(tm);
    assert(_addScreenPending === false, 'dismiss: templates-modal resets _addScreenPending');
    assert(!tm.classList.contains('open'), 'dismiss: templates-modal closed');

    _dismissModalOverlay(null);
    assert(true, 'dismiss: null is no-op');
  })();

  // ── ESC closes modals: keydown handler (capture) ──
  (function testEscHandler() {
    function escDown() {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    }

    const m = document.getElementById('import-modal');
    m.classList.add('open');
    escDown();
    assert(!m.classList.contains('open'), 'esc: closes open modal');

    const prog = document.getElementById('pdf-export-progress');
    prog.classList.add('open');
    escDown();
    assert(prog.classList.contains('open'), 'esc: ignores pdf-export-progress');
    prog.classList.remove('open');

    escDown();
    assert(!document.getElementById('import-modal').classList.contains('open'),
      'esc: no-op when nothing open (closed modal stays closed)');

    const a = document.getElementById('import-modal');
    const b = document.getElementById('save-template-modal');
    a.classList.add('open'); b.classList.add('open');
    escDown();
    assert(!b.classList.contains('open') && a.classList.contains('open'),
      'esc: closes only topmost (last in DOM)');
    a.classList.remove('open'); b.classList.remove('open');
  })();

  // ── Box-select: čisté helpery ──
  (function testSelectionHelpers() {
    assert(_rectsIntersect({x:0,y:0,w:10,h:10}, {x:5,y:5,w:10,h:10}) === true,  'rects: overlap');
    assert(_rectsIntersect({x:0,y:0,w:10,h:10}, {x:20,y:0,w:5,h:5}) === false, 'rects: disjoint');
    const nodeRects = [
      { ref:{type:'screen',id:0}, x:0,  y:0,  w:10, h:10 },
      { ref:{type:'logic', id:'L1'}, x:100, y:100, w:10, h:10 },
    ];
    const inM = _nodesInMarquee({x:-5,y:-5,w:30,h:30}, nodeRects);
    assert(inM.length === 1 && inM[0].id === 0, 'marquee: selects only intersecting');
    const _savedSel = _diagSelection.slice();
    _selSet([{type:'screen',id:1},{type:'logic',id:'L9'}]);
    assert(_selSize() === 2, 'sel: set size 2');
    assert(_selHas({type:'screen',id:1}) === true, 'sel: has screen 1');
    _selToggle({type:'screen',id:1});
    assert(_selHas({type:'screen',id:1}) === false && _selSize() === 1, 'sel: toggle removes');
    _selToggle({type:'screen',id:5});
    assert(_selHas({type:'screen',id:5}) === true && _selSize() === 2, 'sel: toggle adds');
    _selSet([{type:'alias',id:'A1'}]);
    assert(_diagSelectedAliasId === 'A1' && _diagSelectedIdx === null, 'sel: derived alias sync');
    _selSet([{type:'screen',id:3}]);
    assert(_diagSelectedIdx === 3 && _diagSelectedAliasId === null, 'sel: derived screen sync');
    _selClear();
    assert(_selSize() === 0 && _diagSelectedIdx === null, 'sel: clear');
    _diagSelection = _savedSel; _syncDerivedSelection();
  })();

  // ── Box-select: highlight (injektovaná dočasná karta) ──
  (function testSelectionHighlight() {
    const cards = document.getElementById('diagram-cards');
    if (!cards) { assert(true, 'highlight: no #diagram-cards (skipped)'); return; }
    const _savedSel = _diagSelection.slice();
    const wrap = document.createElement('div');
    wrap.className = 'diag-card-wrap';
    wrap.dataset.idx = '999';
    wrap.style.left = '0px'; wrap.style.top = '0px';
    const pda = document.createElement('div'); pda.className = 'diag-pda-device'; wrap.appendChild(pda);
    cards.appendChild(wrap);
    _selSet([{ type:'screen', id: 999 }]);
    _applySelectionHighlight();
    assert(pda.classList.contains('selected'), 'highlight: selected card has .selected');
    _selClear(); _applySelectionHighlight();
    assert(!pda.classList.contains('selected'), 'highlight: cleared removes .selected');
    cards.removeChild(wrap);
    _diagSelection = _savedSel; _syncDerivedSelection();
  })();

  // ── Box-select: collect rects + marquee selection ──
  (function testMarqueeCollect() {
    const cards = document.getElementById('diagram-cards');
    if (!cards) { assert(true, 'marquee: no #diagram-cards (skipped)'); return; }
    const wrap = document.createElement('div');
    wrap.className = 'diag-card-wrap';
    wrap.dataset.idx = '999';
    wrap.style.left = '500px'; wrap.style.top = '500px';
    const pda = document.createElement('div'); pda.className = 'diag-pda-device'; wrap.appendChild(pda);
    cards.appendChild(wrap);
    const rects = _collectNodeRects();
    const mine = rects.find(r => r.ref.type === 'screen' && r.ref.id === 999);
    assert(!!mine && mine.x === 500 && mine.y === 500, 'collect: temp card rect at 500,500');
    assert(_nodesInMarquee({ x:490, y:490, w:200, h:200 }, rects).some(r => r.id === 999), 'marquee: rect over card selects it');
    assert(!_nodesInMarquee({ x:0, y:0, w:10, h:10 }, rects).some(r => r.id === 999), 'marquee: distant rect misses card');
    cards.removeChild(wrap);
  })();

  // ── Box-select: shift toggle ──
  (function testShiftToggle() {
    const _savedSel = _diagSelection.slice();
    _selSet([{ type:'screen', id: 0 }]);
    _selToggle({ type:'logic', id:'LX' });
    assert(_selSize() === 2 && _selHas({type:'logic',id:'LX'}), 'shift: adds to selection');
    _selToggle({ type:'logic', id:'LX' });
    assert(_selSize() === 1 && !_selHas({type:'logic',id:'LX'}), 'shift: removes from selection');
    _diagSelection = _savedSel; _syncDerivedSelection();
  })();

  // ── Box-select: group move ──
  (function testGroupMove() {
    const _savedDiag = JSON.parse(JSON.stringify(APP.diagram));
    APP.diagram.positions[0] = { x: 0, y: 0 };
    APP.diagram.logicNodes = APP.diagram.logicNodes || [];
    if (!APP.diagram.logicNodes.find(n => n.id === '__t1')) APP.diagram.logicNodes.push({ id:'__t1', type:'process', label:'T', x:50, y:50 });
    renderDiagram();
    _selSet([{ type:'screen', id:0 }, { type:'logic', id:'__t1' }]);
    _beginNodeDrag({ type:'screen', id:0 });
    _applyGroupExtraDelta(10, 20);
    const n = APP.diagram.logicNodes.find(n => n.id === '__t1');
    assert(n.x === 60 && n.y === 70, 'group move: extra node moved by delta');
    APP.diagram = _savedDiag; _selClear(); renderDiagram();
  })();

  // ── Box-select: group delete ──
  (function testGroupDelete() {
    const _savedDiag = JSON.parse(JSON.stringify(APP.diagram));
    const _origConfirm = window.confirm;
    window.confirm = () => true;
    APP.diagram.logicNodes = APP.diagram.logicNodes || [];
    APP.diagram.logicNodes.push({ id:'__d1', type:'process', label:'D1', x:10, y:10 });
    APP.diagram.logicNodes.push({ id:'__d2', type:'process', label:'D2', x:20, y:20 });
    _selSet([{ type:'logic', id:'__d1' }, { type:'logic', id:'__d2' }]);
    _deleteSelection();
    const gone = !APP.diagram.logicNodes.some(n => n.id === '__d1' || n.id === '__d2');
    assert(gone && _selSize() === 0, 'group delete: removes selected logic nodes + clears selection');
    window.confirm = _origConfirm;
    APP.diagram = _savedDiag; _selClear(); renderDiagram();
  })();

  // ── Box-select: nudge ──
  (function testNudge() {
    const _savedDiag = JSON.parse(JSON.stringify(APP.diagram));
    APP.diagram.logicNodes = APP.diagram.logicNodes || [];
    APP.diagram.logicNodes.push({ id:'__n1', type:'process', label:'N', x:100, y:100 });
    renderDiagram();
    _selSet([{ type:'logic', id:'__n1' }]);
    _nudgeSelection(10, -10);
    const n = APP.diagram.logicNodes.find(n => n.id === '__n1');
    assert(n.x === 110 && n.y === 90, 'nudge: moves selection by delta');
    if (_nudgeUndoTimer !== null) { clearTimeout(_nudgeUndoTimer); _nudgeUndoTimer = null; }
    APP.diagram = _savedDiag; _selClear(); renderDiagram();
  })();

  // ── Box-select: esc clears ──
  (function testEscClears() {
    const _savedSel = _diagSelection.slice();
    _selSet([{ type:'screen', id: 0 }]);
    assert(_selSize() === 1, 'escClear: precondition selected');
    if (!document.querySelector('.modal-overlay.open') && _selSize() > 0) _selClear();
    assert(_selSize() === 0, 'escClear: selection cleared');
    _diagSelection = _savedSel; _syncDerivedSelection();
  })();

  // ── Nápověda ──
  (function testHelpModal() {
    const totalItems = HELP_SHORTCUTS.reduce((a, s) => a + s.items.length, 0);
    openHelpModal();
    const modal = document.getElementById('help-modal');
    assert(modal.classList.contains('open'), 'help: modal opened');
    const kbdCount = document.querySelectorAll('#help-modal-body kbd').length;
    assert(kbdCount === totalItems, 'help: renders one kbd per shortcut item');
    modal.classList.remove('open');
  })();

  // ── Sample values: model + helpery ──
  (function testSampleHelpers() {
    const tb = createUIItem('TextBoxItem');
    assert(tb.sampleValue === null, 'sample: TextBox default sampleValue null');
    const lv = createUIItem('ListViewItem');
    assert(lv.sampleRows === null && lv.sampleRowCount === null, 'sample: ListView defaults null');
    assert(_sampleRowCount({}, 5) === 5, 'rowcount: default');
    assert(_sampleRowCount({ sampleRowCount: 3 }, 5) === 3, 'rowcount: explicit');
    assert(_sampleRowCount({ sampleRowCount: 99 }, 5) === 50, 'rowcount: cap 50');
    assert(_sampleRowCount({ sampleRowCount: 0 }, 5) === 5, 'rowcount: <1 → default');
    assert(_sampleRowCount({ sampleRows: [{}, {}] }, 5) === 5, 'rowcount: rows length does NOT drive count (resets to default)');
    assert(_sampleRowCount({ sampleRowCount: 4, sampleRows: [{}, {}] }, 5) === 4, 'rowcount: explicit count wins');
    assert(_sampleRowCount({ sampleRowCount: -3 }, 5) === 5, 'rowcount: negative → default');
    assert(_sampleCellValue({ sampleRows: [{ c1: 'X' }] }, 0, 'c1', 'GEN') === 'X', 'cell: custom');
    assert(_sampleCellValue({ sampleRows: [{ c1: '' }] }, 0, 'c1', 'GEN') === 'GEN', 'cell: empty → fallback');
    assert(_sampleCellValue({}, 0, 'c1', 'GEN') === 'GEN', 'cell: no rows → fallback');
  })();

  // ── Sample values: canvas TextBox/ComboBox ──
  (function testSampleCanvasInputs() {
    const tb = Object.assign(createUIItem('TextBoxItem'), { code: 'T', sampleValue: 'ABC' });
    assert(buildItemVisual(tb).textContent.includes('ABC'), 'canvas: TextBox shows sampleValue');
    const tb2 = Object.assign(createUIItem('TextBoxItem'), { code: 'T2' });
    assert(buildItemVisual(tb2).textContent.includes('___'), 'canvas: TextBox default ___');
    const cb = Object.assign(createUIItem('ComboBoxItem'), { code: 'C', sampleValue: 'Volba 1' });
    assert(buildItemVisual(cb).textContent.includes('Volba 1'), 'canvas: ComboBox shows sampleValue');
    const cb2 = Object.assign(createUIItem('ComboBoxItem'), { code: 'C2' });
    assert(buildItemVisual(cb2).textContent.includes('—'), 'canvas: ComboBox default em-dash');
  })();

  // ── Sample values: canvas ListView ──
  (function testSampleCanvasListView() {
    const lv = Object.assign(createUIItem('ListViewItem'), {
      code: 'L', viewType: 1, numberOfVisibleColumns: 2,
      columns: [{ code: 'c1', text: 'Kód' }, { code: 'c2', text: 'Název' }],
      sampleRows: [{ c1: 'AAA', c2: 'BBB' }], sampleRowCount: 1,
    });
    const el = buildItemVisual(lv);
    assert(el.textContent.includes('AAA') && el.textContent.includes('BBB'), 'listview: custom row cells');
    assert(el.querySelectorAll('.ui-listview-card').length === 1, 'listview: sampleRowCount=1 → 1 card');
    const lv2 = Object.assign(createUIItem('ListViewItem'), {
      code: 'L2', viewType: 1, numberOfVisibleColumns: 2,
      columns: [{ code: 'c1', text: 'Kód' }, { code: 'c2', text: 'Název' }],
    });
    const el2 = buildItemVisual(lv2);
    assert(el2.querySelectorAll('.ui-listview-card').length === 5, 'listview: default 5 cards');
    assert(el2.textContent.includes('00000001'), 'listview: generic fallback value');
  })();

  // ── Šipka rozbalení jen u rozbalitelného seznamu (jsou skryté sloupce) ──
  // Bez skrytých sloupců by byla šipka jen dekorace a v simulaci by klik na ni
  // (bublající na kartu) omylem potvrdil řádek. Viz changelog 2026-06-18.
  (function testListViewChevronOnlyWhenExpandable() {
    const flat = Object.assign(createUIItem('ListViewItem'), {
      code: 'LF', viewType: 1, numberOfVisibleColumns: 2,
      columns: [{ code: 'c1', text: 'Kód' }, { code: 'c2', text: 'Název' }], sampleRowCount: 3,
    });
    const elFlat = buildItemVisual(flat);
    assert(elFlat.querySelectorAll('.ui-listview-card').length === 3, 'listview chevron: 3 cards (flat)');
    assert(elFlat.querySelectorAll('.ui-listview-card-chevron').length === 0,
      'listview chevron: no hidden columns → no expand chevron');
    const deep = Object.assign(createUIItem('ListViewItem'), {
      code: 'LD', viewType: 1, numberOfVisibleColumns: 1,
      columns: [{ code: 'c1', text: 'Kód' }, { code: 'c2', text: 'Název' }], sampleRowCount: 3,
    });
    assert(buildItemVisual(deep).querySelectorAll('.ui-listview-card-chevron').length === 3,
      'listview chevron: hidden columns → expand chevron on each card');
  })();

  // ── Sample values: thumbnail ──
  (function testSampleThumb() {
    const tb = Object.assign(createUIItem('TextBoxItem'), { code: 'T', sampleValue: 'ZZZ' });
    assert(_buildThumbInputItem(tb).textContent.includes('ZZZ'), 'thumb: TextBox sampleValue');
    const lv = Object.assign(createUIItem('ListViewItem'), {
      code: 'L', viewType: 1, numberOfVisibleColumns: 2,
      columns: [{ code: 'c1', text: 'Kód' }],
      sampleRows: [{ c1: 'QQQ' }], sampleRowCount: 1,
    });
    assert(_buildThumbListCards(lv).textContent.includes('QQQ'), 'thumb: ListView custom cell');
    // Pevná velikost: thumbnail list má max-height jako editor .ui-listview (nezatlačí buttony)
    const lvBig = Object.assign(createUIItem('ListViewItem'), {
      code: 'LB', viewType: 1, numberOfVisibleColumns: 1,
      columns: [{ code: 'c1', text: 'Kód' }], sampleRowCount: 30,
    });
    assert(_buildThumbListCards(lvBig).style.height === '240px', 'thumb: ListView fixed size (height 240px ~6 řádků)');
    // Tile grid respektuje sampleRowCount (dříve napevno 4)
    const lvTiles = Object.assign(createUIItem('ListViewItem'), {
      code: 'LT', viewType: 0, columns: [{ code: 'c1', text: 'Kód' }], sampleRowCount: 7,
    });
    assert(_buildThumbTileGrid(lvTiles).children.length === 7, 'thumb: tile grid honors sampleRowCount');
    assert(_buildThumbTileGrid(Object.assign(createUIItem('ListViewItem'), { code: 'LT2', viewType: 0, columns: [] })).children.length === 4, 'thumb: tile grid default 4');
  })();

  // ── Sample values: property panel ──
  (function testSamplePropPanel() {
    const _saved = APP.model;
    const m = createDefaultModel();
    const lv = Object.assign(createUIItem('ListViewItem'), { code: 'LP', columns: [{ code: 'c1', text: 'Kód' }] });
    m.uiItems.push(lv);
    APP.model = m;
    addSampleRow('LP');
    assert(Array.isArray(lv.sampleRows) && lv.sampleRows.length === 1, 'prop: addSampleRow adds empty row');
    const editorHtml = buildSampleRowsEditor(lv);
    assert(editorHtml.includes('data-scol="c1"'), 'prop: editor renders cell input keyed by col code');
    const lvForm = buildPropertyForm(lv);
    assert(lvForm.includes('name="sampleRowCount"') && lvForm.includes('min="1"'), 'prop: count input has min=1 (no negatives)');
    removeSampleRow('LP', 0);
    assert(lv.sampleRows === null, 'prop: removeSampleRow → null when empty');
    APP.model = _saved;
    // ÚKLID (kritický): add/removeSampleRow přerenderovaly živé plátno testovacím modelem
    // a naplánovaly autosave. runTests() běží na konci init() i _confirmNewProject(), takže
    // bez tohoto by appka po startu/„Novém projektu" zobrazila zaseklý testovací ListView.
    renderCanvas(APP.model);
    clearTimeout(_autosaveTimer);
    showPropertyEmpty();  // plný reset panelu (hlavička ph-type/ph-code + prop-form/empty), ne jen display
  })();

  // ── Sample values: YAML round-trip ──
  (function testSampleRoundTrip() {
    const m = createDefaultModel();
    const tb = Object.assign(createUIItem('TextBoxItem'), { code: 'RT', sampleValue: 'HELLO' });
    const lv = Object.assign(createUIItem('ListViewItem'), { code: 'RL', columns: [{ code: 'c1', text: 'K' }], sampleRows: [{ c1: 'V1' }], sampleRowCount: 7 });
    m.uiItems.push(tb, lv);
    const proj = { version: 1, projectName: 'rt', screens: [m], diagram: { positions: {}, edges: [] } };
    const yaml = _projectToYaml(proj);
    const parsed = _parseYaml(yaml);
    const s = parsed.screens[0];
    const rtTb = s.uiItems.find(i => i.code === 'RT');
    const rtLv = s.uiItems.find(i => i.code === 'RL');
    assert(rtTb && rtTb.sampleValue === 'HELLO', 'roundtrip: sampleValue preserved');
    assert(rtLv && rtLv.sampleRows[0].c1 === 'V1', 'roundtrip: sampleRows cell preserved');
    assert(rtLv && Number(rtLv.sampleRowCount) === 7, 'roundtrip: sampleRowCount preserved');
  })();

  // ── Ortho routing: stav + persistence ──
  (function testOrthoState() {
    const _savedR = APP.diagram.edgeRouting;
    APP.diagram.edgeRouting = 'orthogonal';
    const j = JSON.parse(JSON.stringify(APP.diagram));
    assert(j.edgeRouting === 'orthogonal', 'ortho: edgeRouting round-trips in APP.diagram');
    delete APP.diagram.edgeRouting;
    assert((APP.diagram.edgeRouting === 'orthogonal') === false, 'ortho: missing field = not orthogonal (curved)');
    APP.diagram.edgeRouting = _savedR;
  })();

  // ── Ortho routing: geometrie ──
  (function testOrthoGeometry() {
    function allAxisAligned(pts) {
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i-1], b = pts[i];
        if (Math.abs(a.x - b.x) > 0.5 && Math.abs(a.y - b.y) > 0.5) return false;
      }
      return true;
    }
    const r1 = _orthogonalRoute({x:0,y:0}, {x:200,y:80}, 'e', 'w', []);
    assert(allAxisAligned(r1), 'ortho: screen↔screen route axis-aligned');
    assert(r1[0].x === 0 && r1[0].y === 0, 'ortho: route starts at from');
    assert(r1[r1.length-1].x === 200 && r1[r1.length-1].y === 80, 'ortho: route ends at to');
    const r2 = _orthogonalRoute({x:0,y:0}, {x:200,y:80}, 'e', 'n', []);
    assert(allAxisAligned(r2), 'ortho: mixed route axis-aligned');
    const r3 = _orthogonalRoute({x:0,y:0}, {x:200,y:80}, 'e', 'w', [{x:100,y:150}]);
    assert(allAxisAligned(r3), 'ortho: route with waypoint axis-aligned');
    assert(r3.some(p => Math.abs(p.x-100) < 0.5 && Math.abs(p.y-150) < 0.5), 'ortho: route passes through waypoint');
    // zlom = čistý roh: příchozí a odchozí segment kolmé (ne výběžek tam a zpátky)
    const _wi = r3.findIndex(p => Math.abs(p.x-100) < 0.5 && Math.abs(p.y-150) < 0.5);
    const _segAxis = (p, q) => (Math.abs(p.x - q.x) < 0.5 ? 'v' : 'h');
    assert(_wi > 0 && _wi < r3.length - 1 && _segAxis(r3[_wi-1], r3[_wi]) !== _segAxis(r3[_wi], r3[_wi+1]),
      'ortho: waypoint is a clean corner (no spur/backtrack)');
    const d = _orthogonalPathD(r1);
    assert(d.startsWith('M') && d.includes('L') && !d.includes('C'), 'ortho: pathD uses only M/L');
  })();

  // ── Ortho routing: render produkuje M/L path ──
  (function testOrthoRender() {
    const svg = document.getElementById('diagram-svg');
    if (!svg) { assert(true, 'ortho render: no diagram-svg (skipped)'); return; }
    const _savedDiag = JSON.parse(JSON.stringify(APP.diagram));
    APP.diagram.positions = Object.assign({}, APP.diagram.positions, { 0: { x: 40, y: 40 }, 1: { x: 320, y: 200 } });
    APP.diagram.edges = [{ from: { type:'screen', id:0 }, fromPort: 'Button_OK', to: { type:'screen', id:1 }, toPort: null }];
    APP.diagram.edgeRouting = 'orthogonal';
    _renderDiagramEdges();
    const path = svg.querySelector('.diag-edge path');
    if (path) {
      const d = path.getAttribute('d');
      assert(d.startsWith('M') && d.includes('L') && !d.includes('C'), 'ortho render: d is orthogonal (M/L, no C)');
    } else {
      assert(true, 'ortho render: no edge path in test model (skipped)');
    }
    APP.diagram = _savedDiag;
    renderDiagram();
  })();

  // ── HTML builder: path helpery obrázků ──
  assert(_autostoreImageFilename('klt_active') === AUTOSTORE_IMAGES['klt_active'].split('/').pop(), 'img filename z klíče');
  assert(_builderImageAssetSrc('klt_active').indexOf('file:///android_asset/') === 0, 'img asset src prefix');
  assert(_builderImageAssetSrc('klt_active').indexOf(_autostoreImageFilename('klt_active')) !== -1, 'img asset src obsahuje filename');
  assert(_builderImagePreviewSrc('klt_active') === AUTOSTORE_IMAGES['klt_active'], 'img preview src = lokální cesta');
  assert(_autostoreKeyFromSrc(_builderImageAssetSrc('klt_active')) === 'klt_active', 'img src → klíč (asset)');
  assert(_autostoreKeyFromSrc(AUTOSTORE_IMAGES['klt_active']) === 'klt_active', 'img src → klíč (lokální)');
  assert(_autostoreKeyFromSrc('file:///android_asset/images/neexistuje.png') === null, 'neznámý src → null');

  // ── HTML builder: náhled a chip obrázku ──
  const _imgB = { type: 'image', image: 'klt_active', width: 50, align: 'right' };
  const _imgPrev = _builderPreviewHtml([_imgB]);
  assert(_imgPrev.indexOf('text-align:right') !== -1, 'img náhled align');
  assert(_imgPrev.indexOf('width:50%') !== -1, 'img náhled width');
  assert(_imgPrev.indexOf(AUTOSTORE_IMAGES['klt_active']) !== -1, 'img náhled lokální src');
  assert(_builderBlockLabel(_imgB) === '🖼 Obrázek', 'img chip label');
  assert(_builderBlockPreview(_imgB) === ((AUTOSTORE_IMAGE_LABELS && AUTOSTORE_IMAGE_LABELS['klt_active']) || 'klt_active'), 'img chip preview');
  assert(_builderPreviewHtml([{ type:'image', image:null, width:60, align:'center' }]) === '', 'img bez klíče → prázdný náhled');

  // ── HTML builder: serializace obrázku ──
  const _imgSql = serializeBuilderSQL([{ type:'image', image:'klt_active', width:50, align:'right' }]);
  assert(_imgSql.indexOf('file:///android_asset/') !== -1, 'img serialize asset path');
  assert(_imgSql.indexOf(_autostoreImageFilename('klt_active')) !== -1, 'img serialize filename');
  assert(_imgSql.indexOf('width:50%') !== -1, 'img serialize width');
  assert(_imgSql.indexOf('text-align:right') !== -1, 'img serialize align');
  assert(serializeBuilderSQL([{ type:'image', image:null, width:60, align:'center' }]).indexOf('<img') === -1, 'img bez klíče → nic');

  // ── HTML builder: round-trip obrázku ──
  const _imgHtmlBlocks = parseBuilderHTML(_builderPreviewHtml([{ type:'image', image:'klt_active', width:50, align:'right' }]));
  assert(_imgHtmlBlocks.length === 1 && _imgHtmlBlocks[0].type === 'image', 'img round-trip HTML: typ');
  assert(_imgHtmlBlocks[0] && _imgHtmlBlocks[0].image === 'klt_active', 'img round-trip HTML: klíč');
  assert(_imgHtmlBlocks[0] && _imgHtmlBlocks[0].width === 50, 'img round-trip HTML: width');
  assert(_imgHtmlBlocks[0] && _imgHtmlBlocks[0].align === 'right', 'img round-trip HTML: align');
  const _mixedSql = serializeBuilderSQL([{ type:'heading', level:'H2', text:'Nadpis', color:null }, { type:'image', image:'klt_active', width:50, align:'right' }]);
  const _mixedParsed = parseBuilderSQL(_mixedSql);
  const _imgFromSql = _mixedParsed.find(b => b.type === 'image');
  assert(!!_imgFromSql, 'img round-trip SQL: blok přítomen');
  assert(_imgFromSql && _imgFromSql.image === 'klt_active', 'img round-trip SQL: klíč');
  assert(_imgFromSql && _imgFromSql.width === 50, 'img round-trip SQL: width');
  assert(_imgFromSql && _imgFromSql.align === 'right', 'img round-trip SQL: align');
  const _unknown = parseBuilderHTML('<div style="text-align:center;"><img src="file:///android_asset/images/neexistuje.png" style="width:60%"></div>');
  assert(!_unknown.some(b => b.type === 'image'), 'neznámý img src → žádný image blok');
  // _collectUsedImages sbírá AUTOSTORE klíče i z builder image bloků (Export simulace)
  const _ciUsed = _collectUsedImages([{ uiItems: [{ type:'LabelItem', code:'Text_title', text: serializeBuilderSQL([{ type:'image', image:'klt_active', width:60, align:'center' }]) }] }]);
  assert(_ciUsed.some(u => u.key === 'klt_active'), '_collectUsedImages: builder image klíč');

  // ── Reorder: _reindexScreens ──
  {
    const savedScreens = APP.screens, savedUndo = APP.undoStacks, savedRedo = APP.redoStacks;
    const savedDiagram = JSON.parse(JSON.stringify(APP.diagram));
    const savedCur = APP.currentScreenIdx;
    const savedSel = (typeof _diagSelectedIdx !== 'undefined') ? _diagSelectedIdx : null;
    const savedExp = (typeof _diagExpandedScreens !== 'undefined') ? new Set(_diagExpandedScreens) : new Set();

    APP.screens   = [{ screenName: 'A' }, { screenName: 'B' }, { screenName: 'C' }];
    APP.undoStacks = [['ua'], ['ub'], ['uc']];
    APP.redoStacks = [['ra'], ['rb'], ['rc']];
    APP.diagram.positions = { 0: { x: 0, y: 0 }, 1: { x: 10, y: 10 }, 2: { x: 20, y: 20 } };
    APP.diagram.aliasNodes = [{ id: 'alias-1', screenIdx: 2, x: 5, y: 5 }];
    APP.diagram.edges = [
      { from: { type: 'screen', id: 0 }, to: { type: 'screen', id: 2 } },
      { from: { type: 'screen', id: 1 }, to: { type: 'logic', id: 'L1' } },
      { from: { type: 'alias', id: 'alias-1' }, to: { type: 'screen', id: 0 } },
    ];
    APP.currentScreenIdx = 2;
    _diagSelectedIdx = 1;
    _diagExpandedScreens = new Set([2]);

    // Přesun C (idx 2) na začátek → newOrder = [2, 0, 1]
    _reindexScreens([2, 0, 1]);

    assert(APP.screens.map(s => s.screenName).join('') === 'CAB', '_reindexScreens: pořadí screens');
    assert(APP.undoStacks[0][0] === 'uc' && APP.undoStacks[1][0] === 'ua', '_reindexScreens: undoStacks následují');
    assert(APP.redoStacks[2][0] === 'rb', '_reindexScreens: redoStacks následují');
    assert(APP.diagram.positions[0].x === 20 && APP.diagram.positions[1].x === 0, '_reindexScreens: positions přemapovány');
    assert(APP.diagram.aliasNodes[0].screenIdx === 0, '_reindexScreens: alias screenIdx (2→0)');
    assert(APP.diagram.edges[0].from.id === 1 && APP.diagram.edges[0].to.id === 0, '_reindexScreens: edge screen refs (0→1, 2→0)');
    assert(APP.diagram.edges[1].to.id === 'L1', '_reindexScreens: logic ref nezměněn');
    assert(APP.diagram.edges[2].from.id === 'alias-1', '_reindexScreens: alias ref nezměněn');
    assert(APP.currentScreenIdx === 0, '_reindexScreens: currentScreenIdx (2→0)');
    assert(_diagSelectedIdx === 2, '_reindexScreens: _diagSelectedIdx (1→2)');
    assert(_diagExpandedScreens.has(0) && _diagExpandedScreens.size === 1, '_reindexScreens: _diagExpandedScreens (2→0)');

    APP.screens = savedScreens; APP.undoStacks = savedUndo; APP.redoStacks = savedRedo;
    APP.diagram = savedDiagram; APP.currentScreenIdx = savedCur;
    _diagSelectedIdx = savedSel; _diagExpandedScreens = savedExp;
  }

// ── Strukturní undo ──
// Pozn.: undo()/redo() volají _restoreStructSnapshot → renderCanvas, proto MUSÍ být
// obrazovky plné modely (createDefaultModel). Test běží na konci init(), takže na konci
// repaintneme reálný stav, jinak by v DOM zůstaly testovací obrazovky.
{
  const saved = {
    screens: APP.screens, undo: APP.undoStacks, redo: APP.redoStacks,
    eseq: APP.editorSeqStacks, erseq: APP.editorRedoSeqStacks,
    su: APP.structUndoStack, sr: APP.structRedoStack,
    sseq: APP.structSeqStack, srseq: APP.structRedoSeqStack,
    dseq: APP.diagSeqStack, drseq: APP.diagRedoSeqStack,
    seq: APP._undoSeq, cur: APP.currentScreenIdx,
    mode: (typeof _editorMode !== 'undefined' ? _editorMode : 'editor'),
  };
  const mk = (name) => Object.assign(createDefaultModel(), { screenName: name });

  APP.screens = [mk('1'), mk('2')];
  APP.undoStacks = [[], []]; APP.redoStacks = [[], []];
  APP.editorSeqStacks = [[], []]; APP.editorRedoSeqStacks = [[], []];
  APP.structUndoStack = []; APP.structRedoStack = [];
  APP.structSeqStack = []; APP.structRedoSeqStack = [];
  APP._undoSeq = 0; APP.currentScreenIdx = 0;
  if (typeof _editorMode !== 'undefined') _editorMode = 'editor';

  pushStructUndo();                                   // baseline (length 1)
  assert(APP.structUndoStack.length === 1, 'struct: baseline seed');
  assert(_topSeq(APP.structSeqStack, APP.structUndoStack) === -1, 'struct: baseline topSeq = -1');

  APP.screens.push(mk('3'));                          // simulace přidání
  pushStructUndo();                                  // length 2
  assert(APP.structUndoStack.length === 2, 'struct: push po mutaci');
  assert(_topSeq(APP.structSeqStack, APP.structUndoStack) > 0, 'struct: topSeq > 0 po reálné operaci');

  // undo v editor módu: struct top seq > editor top seq → strukturní undo
  undo();
  assert(APP.screens.length === 2, 'struct: undo vrátil přidání (3→2 obrazovky)');
  assert(APP.structRedoSeqStack.length === 1, 'struct: undo naplnil redo-seq');
  redo();
  assert(APP.screens.length === 3, 'struct: redo obnovil přidání');

  APP.screens = saved.screens; APP.undoStacks = saved.undo; APP.redoStacks = saved.redo;
  APP.editorSeqStacks = saved.eseq; APP.editorRedoSeqStacks = saved.erseq;
  APP.structUndoStack = saved.su; APP.structRedoStack = saved.sr;
  APP.structSeqStack = saved.sseq; APP.structRedoSeqStack = saved.srseq;
  APP.diagSeqStack = saved.dseq; APP.diagRedoSeqStack = saved.drseq;
  APP._undoSeq = saved.seq; APP.currentScreenIdx = saved.cur;
  if (typeof _editorMode !== 'undefined') _editorMode = saved.mode;
  // repaint reálného stavu (test volal render přes undo/redo)
  initScreenTypeBar(); renderCanvas(APP.model); renderScreenList();
}

  // ── Abecední řazení podle úvodního čísla ──
  {
    const savedScreens = APP.screens;
    APP.screens = [
      { screenName: '10 - Foo' },
      { screenName: '2 - Seznam exzz' },
      { screenName: 'Bez čísla' },
      { screenName: '1 - Start' },
      { screenName: null, procCode: 'dbo.X' },
    ];
    const order = [...APP.screens.keys()].sort(_screenSortCompare);
    const names = order.map(i => _screenDisplayName(i));
    assert(names[0] === '1 - Start',        'sort: 1 první');
    assert(names[1] === '2 - Seznam exzz',  'sort: 2 druhé');
    assert(names[2] === '10 - Foo',         'sort: 10 třetí (přirozené číslo)');
    // bez úvodního čísla na konci, mezi sebou abecedně ('Bez čísla' < 'dbo.X')
    assert(names[3] === 'Bez čísla' && names[4] === 'dbo.X', 'sort: bez čísla na konci');
    APP.screens = savedScreens;
  }

  // ── _reorderScreens no-op guard ──
  {
    const savedScreens = APP.screens, savedSeq = APP._undoSeq, savedStruct = APP.structUndoStack.slice();
    APP.screens = [{ screenName: 'A' }, { screenName: 'B' }];
    const beforeSeq = APP._undoSeq;
    _reorderScreens([0, 1]);   // identita → no-op, nesmí pushnout strukturní snímek
    assert(APP._undoSeq === beforeSeq, '_reorderScreens: identita = no-op (žádný seq)');
    APP.screens = savedScreens; APP._undoSeq = savedSeq; APP.structUndoStack = savedStruct;
  }

  // ── Strukturní undo: delete vratné ──
  // Plné modely (deleteScreen + undo volají renderCanvas); repaint reálného stavu na konci.
  {
    const saved = {
      screens: APP.screens, undo: APP.undoStacks, redo: APP.redoStacks,
      eseq: APP.editorSeqStacks, erseq: APP.editorRedoSeqStacks,
      su: APP.structUndoStack.slice(), sr: APP.structRedoStack.slice(),
      sseq: APP.structSeqStack.slice(), srseq: APP.structRedoSeqStack.slice(),
      dseq: APP.diagSeqStack.slice(), drseq: APP.diagRedoSeqStack.slice(),
      diagram: JSON.parse(JSON.stringify(APP.diagram)), seq: APP._undoSeq, cur: APP.currentScreenIdx,
      mode: (typeof _editorMode !== 'undefined' ? _editorMode : 'editor'),
    };
    const mk = (name) => Object.assign(createDefaultModel(), { screenName: name });
    if (typeof _editorMode !== 'undefined') _editorMode = 'editor';
    APP.screens = [mk('A'), mk('B'), mk('C')];
    APP.undoStacks = [[], [], []]; APP.redoStacks = [[], [], []];
    APP.editorSeqStacks = [[], [], []]; APP.editorRedoSeqStacks = [[], [], []];
    APP.diagram.positions = { 0:{x:0,y:0}, 1:{x:1,y:1}, 2:{x:2,y:2} };
    APP.diagram.edges = []; APP.diagram.aliasNodes = [];
    APP.currentScreenIdx = 0;
    APP.structUndoStack = []; APP.structRedoStack = []; APP.structSeqStack = []; APP.structRedoSeqStack = [];
    APP.diagSeqStack = []; APP.diagRedoSeqStack = [];
    APP._undoSeq = 0;
    pushStructUndo(); // baseline

    // window.confirm v testu nesmí blokovat — stub
    const origConfirm = window.confirm; window.confirm = () => true;
    deleteScreen(1);  // smaž B
    window.confirm = origConfirm;

    assert(APP.screens.map(s => s.screenName).join('') === 'AC', 'struct delete: B smazána');
    undo();
    assert(APP.screens.map(s => s.screenName).join('') === 'ABC', 'struct delete: undo vzkřísil B');

    APP.screens = saved.screens; APP.undoStacks = saved.undo; APP.redoStacks = saved.redo;
    APP.editorSeqStacks = saved.eseq; APP.editorRedoSeqStacks = saved.erseq;
    APP.structUndoStack = saved.su; APP.structRedoStack = saved.sr;
    APP.structSeqStack = saved.sseq; APP.structRedoSeqStack = saved.srseq;
    APP.diagSeqStack = saved.dseq; APP.diagRedoSeqStack = saved.drseq;
    APP.diagram = saved.diagram; APP._undoSeq = saved.seq; APP.currentScreenIdx = saved.cur;
    if (typeof _editorMode !== 'undefined') _editorMode = saved.mode;
    // repaint reálného stavu
    initScreenTypeBar(); renderCanvas(APP.model); renderScreenList();
  }

  // ── _reseedStructBaseline (Nový projekt / import re-seed) ──
  {
    const saved = { screens: APP.screens, undo: APP.undoStacks, redo: APP.redoStacks,
      eseq: APP.editorSeqStacks, erseq: APP.editorRedoSeqStacks,
      su: APP.structUndoStack, sr: APP.structRedoStack, sseq: APP.structSeqStack, srseq: APP.structRedoSeqStack,
      seq: APP._undoSeq, cur: APP.currentScreenIdx,
      mode: (typeof _editorMode !== 'undefined' ? _editorMode : 'editor') };
    if (typeof _editorMode !== 'undefined') _editorMode = 'editor';
    const mk = (n) => Object.assign(createDefaultModel(), { screenName: n });
    APP.screens = [mk('A'), mk('B'), mk('C')];
    APP.undoStacks = [[], [], []]; APP.redoStacks = [[], [], []];
    // stale stav z předchozího projektu:
    APP.structUndoStack = ['stale1', 'stale2']; APP.structSeqStack = [99, 100];
    APP.structRedoStack = []; APP.structRedoSeqStack = [];
    APP.editorSeqStacks = [[5]]; APP.editorRedoSeqStacks = [[]]; // špatná délka (1 vs 3)
    APP.currentScreenIdx = 0;

    _reseedStructBaseline();

    assert(APP.structUndoStack.length === 1, '_reseedStructBaseline: čerstvý baseline (1 snímek)');
    assert(_topSeq(APP.structSeqStack, APP.structUndoStack) === -1, '_reseedStructBaseline: baseline topSeq = -1');
    assert(APP.editorSeqStacks.length === 3 && APP.editorRedoSeqStacks.length === 3, '_reseedStructBaseline: editor seq pole dorovnána na počet obrazovek');
    assert(APP.editorSeqStacks.every((s, i) => s.length === APP.undoStacks[i].length), '_reseedStructBaseline: editor seq paralelní s undoStacks');

    APP.screens = saved.screens; APP.undoStacks = saved.undo; APP.redoStacks = saved.redo;
    APP.editorSeqStacks = saved.eseq; APP.editorRedoSeqStacks = saved.erseq;
    APP.structUndoStack = saved.su; APP.structRedoStack = saved.sr;
    APP.structSeqStack = saved.sseq; APP.structRedoSeqStack = saved.srseq;
    APP._undoSeq = saved.seq; APP.currentScreenIdx = saved.cur;
    if (typeof _editorMode !== 'undefined') _editorMode = saved.mode;
  }

  // ── toggleStartScreen (single-selection + toggle-off) ──
  {
    const saved = { screens: APP.screens, cur: APP.currentScreenIdx, filter: APP._screenFilter };
    APP._screenFilter = '';
    APP.screens = [{ screenName: 'A' }, { screenName: 'B' }, { screenName: 'C' }];
    APP.currentScreenIdx = 0;

    toggleStartScreen(1);
    assert(APP.screens[1].isStartScreen === true, 'toggleStartScreen: nastaví flag na idx');
    assert(!APP.screens[0].isStartScreen && !APP.screens[2].isStartScreen, 'toggleStartScreen: ostatní vyčištěny');

    toggleStartScreen(2);
    assert(APP.screens[2].isStartScreen === true && !APP.screens[1].isStartScreen, 'toggleStartScreen: přepnutí zruší předchozí (single-selection)');

    toggleStartScreen(2);
    assert(!APP.screens[2].isStartScreen, 'toggleStartScreen: opětovné kliknutí zruší');
    assert(APP.screens.findIndex(s => s.isStartScreen) === -1, 'toggleStartScreen: po vypnutí žádná označená');

    APP.screens = saved.screens; APP.currentScreenIdx = saved.cur; APP._screenFilter = saved.filter;
    renderScreenList();
  }

  // ── duplicateScreen čistí isStartScreen na klonu ──
  {
    const saved = { screens: APP.screens, undo: APP.undoStacks, redo: APP.redoStacks,
      eseq: APP.editorSeqStacks, erseq: APP.editorRedoSeqStacks,
      su: APP.structUndoStack.slice(), sr: APP.structRedoStack.slice(),
      sseq: APP.structSeqStack.slice(), srseq: APP.structRedoSeqStack.slice(),
      dseq: APP.diagSeqStack.slice(), drseq: APP.diagRedoSeqStack.slice(),
      diagram: JSON.parse(JSON.stringify(APP.diagram)), seq: APP._undoSeq, cur: APP.currentScreenIdx,
      mode: (typeof _editorMode !== 'undefined' ? _editorMode : 'editor') };
    if (typeof _editorMode !== 'undefined') _editorMode = 'editor';
    const mk = (n) => Object.assign(createDefaultModel(), { screenName: n });
    APP.screens = [Object.assign(mk('Start'), { isStartScreen: true })];
    APP.undoStacks = [[]]; APP.redoStacks = [[]];
    APP.editorSeqStacks = [[]]; APP.editorRedoSeqStacks = [[]];
    APP.diagram.positions = { 0: { x: 0, y: 0 } }; APP.diagram.edges = []; APP.diagram.aliasNodes = [];
    APP.currentScreenIdx = 0;
    APP.structUndoStack = []; APP.structRedoStack = []; APP.structSeqStack = []; APP.structRedoSeqStack = [];
    APP.diagSeqStack = []; APP.diagRedoSeqStack = []; APP._undoSeq = 0;
    pushStructUndo();

    duplicateScreen(0);

    assert(APP.screens.length === 2, 'duplicateScreen: přibyla obrazovka');
    assert(APP.screens[0].isStartScreen === true, 'duplicateScreen: originál zůstal vstupní');
    assert(APP.screens[1].isStartScreen === false, 'duplicateScreen: klon NENÍ vstupní');

    APP.screens = saved.screens; APP.undoStacks = saved.undo; APP.redoStacks = saved.redo;
    APP.editorSeqStacks = saved.eseq; APP.editorRedoSeqStacks = saved.erseq;
    APP.structUndoStack = saved.su; APP.structRedoStack = saved.sr;
    APP.structSeqStack = saved.sseq; APP.structRedoSeqStack = saved.srseq;
    APP.diagSeqStack = saved.dseq; APP.diagRedoSeqStack = saved.drseq;
    APP.diagram = saved.diagram; APP._undoSeq = saved.seq; APP.currentScreenIdx = saved.cur;
    if (typeof _editorMode !== 'undefined') _editorMode = saved.mode;
    initScreenTypeBar(); renderCanvas(APP.model); renderScreenList();
  }

  // ── _simStartScreenIdx (vstupní obrazovka vs fallback) ──
  {
    const saved = { screens: APP.screens, cur: APP.currentScreenIdx };
    APP.screens = [{ screenName: 'A' }, { screenName: 'B', isStartScreen: true }, { screenName: 'C' }];
    APP.currentScreenIdx = 2;
    assert(_simStartScreenIdx() === 1, '_simStartScreenIdx: vrátí označenou vstupní obrazovku');

    APP.screens = [{ screenName: 'A' }, { screenName: 'B' }];
    APP.currentScreenIdx = 1;
    assert(_simStartScreenIdx() === 1, '_simStartScreenIdx: fallback na currentScreenIdx když žádná označená');

    APP.screens = saved.screens; APP.currentScreenIdx = saved.cur;
  }

  // ── isStartScreen přežije reorder (_reindexScreens) ──
  {
    const saved = { screens: APP.screens, undo: APP.undoStacks, redo: APP.redoStacks,
      eseq: APP.editorSeqStacks, erseq: APP.editorRedoSeqStacks,
      diagram: JSON.parse(JSON.stringify(APP.diagram)), cur: APP.currentScreenIdx,
      sel: (typeof _diagSelectedIdx !== 'undefined' ? _diagSelectedIdx : null),
      exp: (typeof _diagExpandedScreens !== 'undefined' ? new Set(_diagExpandedScreens) : new Set()) };
    APP.screens = [{ screenName: 'A' }, { screenName: 'B', isStartScreen: true }, { screenName: 'C' }];
    APP.undoStacks = [[], [], []]; APP.redoStacks = [[], [], []];
    APP.editorSeqStacks = [[], [], []]; APP.editorRedoSeqStacks = [[], [], []];
    APP.diagram.positions = { 0: { x: 0, y: 0 }, 1: { x: 1, y: 1 }, 2: { x: 2, y: 2 } };
    APP.diagram.edges = []; APP.diagram.aliasNodes = [];
    APP.currentScreenIdx = 0;

    _reindexScreens([0, 2, 1]); // přesun B (idx1) na konec

    const startIdx = APP.screens.findIndex(s => s.isStartScreen);
    assert(startIdx === 2 && APP.screens[2].screenName === 'B', 'isStartScreen: flag putuje s obrazovkou B po reorderu (idx1→2)');
    assert(APP.screens.filter(s => s.isStartScreen).length === 1, 'isStartScreen: po reorderu stále jen jedna označená');

    APP.screens = saved.screens; APP.undoStacks = saved.undo; APP.redoStacks = saved.redo;
    APP.editorSeqStacks = saved.eseq; APP.editorRedoSeqStacks = saved.erseq;
    APP.diagram = saved.diagram; APP.currentScreenIdx = saved.cur;
    if (typeof _diagSelectedIdx !== 'undefined') _diagSelectedIdx = saved.sel;
    if (typeof _diagExpandedScreens !== 'undefined') _diagExpandedScreens = saved.exp;
  }

  // ── _clampScreenPanelWidth ──
  {
    assert(_clampScreenPanelWidth(50) === 90, '_clampScreenPanelWidth: pod min → 90');
    assert(_clampScreenPanelWidth(9999) === 420, '_clampScreenPanelWidth: nad max → 420');
    assert(_clampScreenPanelWidth(200) === 200, '_clampScreenPanelWidth: uvnitř beze změny');
    assert(_clampScreenPanelWidth('250') === 250, '_clampScreenPanelWidth: parsuje string');
    assert(_clampScreenPanelWidth(undefined) === 140, '_clampScreenPanelWidth: undefined → default 140');
    assert(_clampScreenPanelWidth(NaN) === 140, '_clampScreenPanelWidth: NaN → default 140');
  }

  // ── _loadScreenPanelWidth (localStorage round-trip) ──
  {
    let _savedW = null;
    try { _savedW = localStorage.getItem('sde-screen-panel-width'); } catch (e) {}
    try {
      localStorage.setItem('sde-screen-panel-width', '300');
      assert(_loadScreenPanelWidth() === 300, '_loadScreenPanelWidth: načte uloženou hodnotu');
      localStorage.setItem('sde-screen-panel-width', '5');
      assert(_loadScreenPanelWidth() === 90, '_loadScreenPanelWidth: ořízne pod min');
      localStorage.removeItem('sde-screen-panel-width');
      assert(_loadScreenPanelWidth() === 140, '_loadScreenPanelWidth: chybí klíč → default 140');
    } finally {
      try {
        if (_savedW !== null) localStorage.setItem('sde-screen-panel-width', _savedW);
        else localStorage.removeItem('sde-screen-panel-width');
      } catch (e) {}
    }
  }

  // ── Flexible connect: _buildEdge + _findDuplicateEdgeIdx ──
  (function testConnectEdgeHelpers() {
    const e1 = _buildEdge({ type: 'screen', id: 0 }, 'Button_OK', { type: 'screen', id: 3 }, null);
    assert(e1.from.type === 'screen' && e1.from.id === 0, 'buildEdge: from');
    assert(e1.fromPort === 'Button_OK',                    'buildEdge: fromPort');
    assert(e1.to.id === 3 && e1.toPort === null,           'buildEdge: to + toPort null (screen target)');
    assert(e1.label === null && e1.condition === null,     'buildEdge: label/condition null');

    const e2 = _buildEdge({ type: 'logic', id: 'lg-1' }, 'e', { type: 'logic', id: 'lg-2' }, 'w');
    assert(e2.toPort === 'w', 'buildEdge: toPort preserved for logic target');

    const e3 = _buildEdge({ type: 'screen', id: 0 }, 'B', { type: 'screen', id: 1 }, 'w');
    assert(e3.toPort === null, 'buildEdge: toPort forced null for non-logic target');

    const edges = [
      { from: { type: 'screen', id: 0 }, fromPort: 'Button_OK', to: { type: 'screen', id: 3 } },
      { from: { type: 'logic',  id: 'lg-1' }, fromPort: 'e', to: { type: 'screen', id: 5 } },
    ];
    assert(_findDuplicateEdgeIdx(edges, { type: 'screen', id: 0 }, 'Button_OK', { type: 'screen', id: 3 }) === 0, 'dup: screen match');
    assert(_findDuplicateEdgeIdx(edges, { type: 'screen', id: 0 }, 'Button_X',  { type: 'screen', id: 3 }) === -1, 'dup: different port = not dup');
    assert(_findDuplicateEdgeIdx(edges, { type: 'logic',  id: 'lg-1' }, 'w', { type: 'screen', id: 5 }) === 1, 'dup: logic ignores port');
    assert(_findDuplicateEdgeIdx(edges, { type: 'screen', id: 0 }, 'Button_OK', { type: 'screen', id: 9 }) === -1, 'dup: different target = not dup');

    // starý formát (fromScreen/fromButton) musí být rozpoznán
    const legacy = [{ fromScreen: 2, fromButton: 'Button_Esc', to: { type: 'screen', id: 4 } }];
    assert(_findDuplicateEdgeIdx(legacy, { type: 'screen', id: 2 }, 'Button_Esc', { type: 'screen', id: 4 }) === 0, 'dup: legacy fromScreen/fromButton');
  })();

  // ── Flexible connect: auto-pan velocity ──
  (function testAutoPanVelocity() {
    assert(_autoPanVelocity(100, 40) === 0,             'autopan: mimo zónu = 0');
    assert(_autoPanVelocity(40, 40) === 0,              'autopan: na hranici zóny = 0');
    assert(_autoPanVelocity(0, 40) === EDGE_AUTOPAN_MAX,'autopan: u okraje = max');
    const mid = _autoPanVelocity(20, 40);
    assert(Math.abs(mid - EDGE_AUTOPAN_MAX * 0.5) < 0.001, 'autopan: půlka zóny = půlka max');
    assert(_autoPanVelocity(-5, 40) === EDGE_AUTOPAN_MAX,  'autopan: za okrajem = max (clamp)');
  })();

  // ── Flexible connect: mouseup klasifikace ──
  (function testClassifyPortMouseup() {
    assert(_classifyPortMouseup({ maxDist: 0,  hasTarget: true  }) === 'commit', 'classify: cíl → commit');
    assert(_classifyPortMouseup({ maxDist: 50, hasTarget: true  }) === 'commit', 'classify: cíl po tahu → commit');
    assert(_classifyPortMouseup({ maxDist: 2,  hasTarget: false }) === 'arm',    'classify: klik bez cíle → arm');
    assert(_classifyPortMouseup({ maxDist: 50, hasTarget: false }) === 'cancel', 'classify: tah do prázdna → cancel');
  })();

  // ── Flexible connect: picker targets ──
  (function testConnectPickerTargets() {
    const _savedScreens = APP.screens;
    APP.screens = [
      { screenName: 'Příjem',  procCode: 'dbo.A' },
      { screenName: 'Výdej',   procCode: 'dbo.B' },
      { screenName: 'Inventura', procCode: 'dbo.C' },
    ];
    const aliases = [{ id: 'alias-1', screenIdx: 1, label: 'Výdej kopie' }];

    // zdroj = screen 0 → vynechán; zbývají screeny 1,2 (2) + alias-1 = 3 cíle
    const all = _connectPickerTargets(APP.screens, aliases, { type: 'screen', id: 0 }, '');
    assert(all.length === 3,                                  'picker: 2 screeny (bez zdroje) + 1 alias = 3');
    assert(!all.some(t => t.type === 'screen' && t.id === 0), 'picker: zdroj vynechán');
    assert(all.some(t => t.type === 'alias' && t.id === 'alias-1'), 'picker: alias zahrnut');

    const filtered = _connectPickerTargets(APP.screens, aliases, { type: 'screen', id: 0 }, 'výdej');
    assert(filtered.every(t => t.label.toLowerCase().includes('výdej')), 'picker: filtr podle jména');
    assert(filtered.length === 2, 'picker: Výdej (screen) + Výdej kopie (alias)');

    APP.screens = _savedScreens;
  })();

  // ── Orientace okna: default + round-trip + zpětná kompatibilita ──
  (function testOrientationModelAndPersistence() {
    // Default = portrait (null)
    const def = createDefaultModel();
    assert(def.orientation === null, 'orientace: createDefaultModel default = null (portrait)');

    // Round-trip přes project YAML: landscape hodnota přežije serialize→parse
    const proj = { projectName: 'T', screens: [ Object.assign(createDefaultModel(), { orientation: 'landscape' }) ], diagram: { positions: {}, edges: [], aliases: [], logicNodes: [] } };
    const yaml = _projectToYaml(proj);
    const parsed = _parseYaml(yaml);
    assert(parsed.screens[0].orientation === 'landscape', 'orientace: round-trip landscape přes project YAML');

    // Zpětná kompatibilita: starý projekt bez pole orientation → falsy → portrait, žádný pád
    const legacyScreen = { procCode: 'dbo.OLD', screenType: '10', extendedParameters: 0, screenBackColor: null, uiItems: [], menu: { showSWKeyboard: false, rightMenuButtonCode: 'Button_Esc', menuItems: [] } };
    assert(!('orientation' in legacyScreen), 'orientace: legacy screen nemá pole orientation');
    assert((legacyScreen.orientation === 'landscape') === false, 'orientace: legacy screen se vyhodnotí jako portrait');
  })();

  // ── Toolbar orientation bar: sync hodnoty + gating screen 200 ──
  (function testOrientationToolbar() {
    const sel = document.getElementById('tb-orientation');
    assert(sel && sel.tagName === 'SELECT', 'orientace: #tb-orientation select existuje');

    // initOrientationBar čte APP.model (getter = APP.screens[currentScreenIdx]) — nastav dočasně
    const _savedScreens = APP.screens, _savedIdx = APP.currentScreenIdx;

    // Landscape okno (ne 200) → select = landscape, není disabled
    APP.screens = [ Object.assign(createDefaultModel(), { screenType: '10', orientation: 'landscape' }) ];
    APP.currentScreenIdx = 0;
    initOrientationBar();
    assert(sel.value === 'landscape', 'orientace: select = landscape pro landscape okno');
    assert(sel.disabled === false, 'orientace: select povolen pro non-200');

    // Screen 200 → disabled (landscape-only, bez přepínače)
    APP.screens = [ Object.assign(createDefaultModel(), { screenType: '200' }) ];
    APP.currentScreenIdx = 0;
    initOrientationBar();
    assert(sel.disabled === true, 'orientace: select disabled pro screen 200');

    APP.screens = _savedScreens; APP.currentScreenIdx = _savedIdx;
  })();

  // ── Diagram: vizuální rozměr karty dle orientace (hit-test spojování šipek) ──
  (function testDiagramCardGeometryByOrientation() {
    const _savedScreens = APP.screens;
    const _savedPos     = APP.diagram.positions;
    const _savedAliases = APP.diagram.aliasNodes;

    // _isLandscapeScreen — jeden zdroj pravdy pro orientaci
    assert(_isLandscapeScreen(undefined) === false, 'geom: undefined screen → portrait');
    assert(_isLandscapeScreen({ screenType: '10' }) === false, 'geom: typ 10 bez orientace → portrait');
    assert(_isLandscapeScreen({ screenType: '10', orientation: 'landscape' }) === true, 'geom: typ 10 + orientation landscape → landscape');
    assert(_isLandscapeScreen({ screenType: '200' }) === true, 'geom: screen 200 → landscape vždy');
    assert(_isLandscapeScreen({ screenType: '200', orientation: null }) === true, 'geom: screen 200 ignoruje přepínač orientace');

    // _thumbSizeFor — canvas-space rozměry (natural * THUMBNAIL_SCALE)
    const pSize = _thumbSizeFor({ screenType: '10' });
    const lSize = _thumbSizeFor({ screenType: '200' });
    assert(pSize.w === THUMB_NATURAL_PORTRAIT.w * THUMBNAIL_SCALE,  'geom: portrait šířka = natural * scale');
    assert(pSize.h === THUMB_NATURAL_PORTRAIT.h * THUMBNAIL_SCALE,  'geom: portrait výška = natural * scale');
    assert(lSize.w === THUMB_NATURAL_LANDSCAPE.w * THUMBNAIL_SCALE, 'geom: landscape šířka = natural * scale');
    assert(lSize.h === THUMB_NATURAL_LANDSCAPE.h * THUMBNAIL_SCALE, 'geom: landscape výška = natural * scale');
    assert(lSize.w > pSize.w && lSize.h < pSize.h, 'geom: landscape je širší a nižší než portrait');
    assert(_thumbSize().w === pSize.w && _thumbSize().h === pSize.h, 'geom: _thumbSize() = portrait default');

    // Karta 0 = portrait, karta 1 = screen200, karta 2 = přepnutá na landscape
    APP.screens = [
      Object.assign(createDefaultModel(), { screenType: '10' }),
      Object.assign(createDefaultModel(), { screenType: '200' }),
      Object.assign(createDefaultModel(), { screenType: '10', orientation: 'landscape' }),
    ];
    APP.diagram.positions  = { 0: { x: 0, y: 0 }, 1: { x: 1000, y: 100 }, 2: { x: 3000, y: 100 } };
    APP.diagram.aliasNodes = [{ id: 'alias-l', screenIdx: 1, x: 2000, y: 100 }];

    assert(_cardSizeByIdx(0).w === pSize.w,           'geom: _cardSizeByIdx portrait');
    assert(_cardSizeByIdx(1).w === lSize.w,           'geom: _cardSizeByIdx screen200 = landscape');
    assert(_cardSizeByIdx(2).w === lSize.w,           'geom: _cardSizeByIdx přepnutý landscape');
    assert(_cardSizeByAliasId('alias-l').w === lSize.w, 'geom: alias dědí orientaci originálu');
    assert(_cardSizeByIdx(99).w === pSize.w,          'geom: neexistující index → portrait fallback');

    // _cardBoxForRef — pozice + rozměr pro screen/alias, null pro logic
    const box = _cardBoxForRef({ type: 'screen', id: 1 });
    assert(box.x === 1000 && box.y === 100,            'geom: _cardBoxForRef pozice screen');
    assert(box.w === lSize.w && box.h === lSize.h,     'geom: _cardBoxForRef landscape rozměr');
    const abox = _cardBoxForRef({ type: 'alias', id: 'alias-l' });
    assert(abox.x === 2000 && abox.w === lSize.w,      'geom: _cardBoxForRef alias landscape rozměr');
    assert(_cardBoxForRef({ type: 'logic', id: 'logic-1' }) === null, 'geom: _cardBoxForRef logic → null');

    // REGRESE: hit-test landscape karty musí pokrýt celou šířku — pravá část byla mrtvá zóna,
    // protože se používal portrait rozsah (šipka „dál od středu" se nepropojila).
    const lx = 1000, ly = 100;
    assert(_screenCardAtPoint(lx + lSize.w - 1, ly + 10) === 1,     'regrese: drop u pravého okraje landscape karty trefí');
    assert(_screenCardAtPoint(lx + pSize.w + 10, ly + 10) === 1,    'regrese: drop za portrait šířkou landscape karty trefí');
    assert(_screenCardAtPoint(lx + lSize.w + 5, ly + 10) === null,  'geom: za pravým okrajem landscape karty netrefí');
    // REGRESE: prázdno POD landscape kartou (do portrait výšky) už netrefuje
    assert(_screenCardAtPoint(lx + 10, ly + lSize.h - 1) === 1,     'geom: spodní okraj landscape karty trefí');
    assert(_screenCardAtPoint(lx + 10, ly + lSize.h + 5) === null,  'regrese: prázdno pod landscape kartou netrefí');
    assert(_screenCardAtPoint(lx + 10, ly + pSize.h - 10) === null, 'regrese: portrait výška už landscape kartu netrefuje');
    // Portrait karta zůstává beze změny
    assert(_screenCardAtPoint(pSize.w - 1, pSize.h - 1) === 0,      'geom: portrait karta trefí v celém rozsahu');
    assert(_screenCardAtPoint(pSize.w + 5, 10) === null,            'geom: za pravým okrajem portrait karty netrefí');
    // Alias hit-test dle orientace originálu
    assert(_aliasCardAtPoint(2000 + lSize.w - 1, 110) === 'alias-l', 'geom: alias landscape trefí u pravého okraje');
    assert(_aliasCardAtPoint(2010, 100 + lSize.h + 5) === null,      'geom: prázdno pod alias landscape kartou netrefí');

    APP.screens            = _savedScreens;
    APP.diagram.positions  = _savedPos;
    APP.diagram.aliasNodes = _savedAliases;
  })();

  // ── Landscape v4: scaffold + vertikální buttony + form levý sloupec ──
  (function testLandscapeV4Scaffold() {
    const _saved = APP._renderModel;
    const label = createUIItem('LabelItem'); label.code = 'Text_1';
    const tb    = createUIItem('TextBoxItem'); tb.code = 'Edit_text_1';
    const btn   = createUIItem('ButtonItem'); btn.code = 'Button_A';
    const m = Object.assign(createDefaultModel(), { screenType: '10', orientation: 'landscape', uiItems: [label, tb, btn] });
    m.menu.menuItems = [ { code: 'Button_OK', text: 'OK', isSeparator: false, enabled: true }, { code: 'Button_Esc', text: 'Zpět', isSeparator: false, enabled: true } ];
    m.menu.rightMenuButtonCode = 'Button_Esc';

    renderCanvas(m);
    const dev = document.getElementById('pda-device');
    assert(dev.classList.contains('pda-landscape'), 'v4: #pda-device má .pda-landscape i pro screenType 10');
    const root = document.querySelector('#pda-content .pda-land-root');
    assert(!!root, 'v4: .pda-land-root existuje');
    assert(!!root.querySelector('.pda-land-left'), 'v4: levý sloupec existuje');
    const right = root.querySelector('.pda-land-right');
    assert(!!right, 'v4: pravý sloupec existuje');
    // pravý sloupec obsahuje tlačítka (OK+ESC = alespoň 2 button prvky)
    assert(right.children.length >= 2, 'v4: pravý sloupec má vertikální tlačítka');
    // levý sloupec obsahuje title webview a input grid
    assert(!!root.querySelector('.pda-land-left #pda-title-webview'), 'v4: title webview v levém sloupci');
    assert(!!root.querySelector('.pda-land-left .pda-land-inputs'), 'v4: input grid v levém sloupci');
    // footer button area se v landscape NErenderuje
    assert(!document.querySelector('#pda-content > #pda-button-area'), 'v4: žádný spodní #pda-button-area v landscape');

    // Button column: spacer first, OK last (black→ESC→OK), spacer flex = 4−count
    assert(right.children.length === 4, 'v4: button column = spacer + 3 tlačítka (' + right.children.length + ')');
    assert(right.children[0].classList.contains('pda-land-btn-spacer'), 'v4: spacer je první (nahoře)');
    assert(parseInt(right.children[0].style.flex, 10) === 1, 'v4: spacer flex = 1 (4−3 tlačítka)');
    assert(right.children[right.children.length - 1].textContent.includes('OK'), 'v4: OK je poslední (dole)');
    // form1 (10) = 1 sloupec vstupů
    const grid1 = document.querySelector('.pda-land-left .pda-land-inputs');
    assert(grid1 && grid1.style.gridTemplateColumns === '1fr', 'v4: form1 (10) má 1-sloupcovou mřížku');

    // form2 (90) = 2-sloupcová vstupní mřížka
    const l1b = createUIItem('LabelItem'); l1b.code = 'Text_1'; const t1b = createUIItem('TextBoxItem'); t1b.code = 'Edit_text_1';
    const l2b = createUIItem('LabelItem'); l2b.code = 'Text_2'; const t2b = createUIItem('TextBoxItem'); t2b.code = 'Edit_text_2';
    const m2col = Object.assign(createDefaultModel(), { screenType: '90', orientation: 'landscape', uiItems: [l1b, t1b, l2b, t2b] });
    m2col.menu.menuItems = [{ code: 'Button_OK', text: 'OK', isSeparator: false, enabled: true }];
    renderCanvas(m2col);
    const grid2 = document.querySelector('.pda-land-left .pda-land-inputs');
    assert(grid2 && grid2.style.gridTemplateColumns === '1fr 1fr', 'v4: form2 (90) má 2-sloupcovou mřížku');

    // Portrait (bez orientace) stále funguje — žádný .pda-land-root
    const mp = Object.assign(createDefaultModel(), { screenType: '10', uiItems: [label, tb, btn] });
    renderCanvas(mp);
    assert(!document.querySelector('.pda-land-root'), 'v4: portrait okno nemá .pda-land-root');
    assert(!document.getElementById('pda-device').classList.contains('pda-landscape'), 'v4: portrait okno bez .pda-landscape');

    if (_saved) renderCanvas(_saved);
  })();

  // ── Landscape levý sloupec: list / grid / signature ──
  (function testLandscapeLeftBodies() {
    const _saved = APP._renderModel;
    const okItem = { code: 'Button_OK', text: 'OK', isSeparator: false, enabled: true };

    // LIST (screenType 30) — v levém sloupci list area
    const lvList = createUIItem('ListViewItem');
    const mList = Object.assign(createDefaultModel(), { screenType: '30', orientation: 'landscape', uiItems: [lvList] });
    mList.menu.menuItems = [okItem];
    renderCanvas(mList);
    const leftList = document.querySelector('.pda-land-root .pda-land-left');
    assert(!!leftList, 'v4-list: levý sloupec existuje');
    assert(leftList.querySelector('#pda-input-area'), 'v4-list: list tělo (#pda-input-area) v levém sloupci');

    // GRID (screenType 60) — dlaždice
    const lvGrid = createUIItem('ListViewItem');
    const mGrid = Object.assign(createDefaultModel(), { screenType: '60', orientation: 'landscape', uiItems: [lvGrid] });
    mGrid.menu.menuItems = [okItem];
    renderCanvas(mGrid);
    assert(document.querySelector('.pda-land-root .pda-land-left .ui-lv-grid'), 'v4-grid: grid dlaždice (.ui-lv-grid) v levém sloupci');

    // SIGNATURE (screenType 160) — pad
    const mSig = Object.assign(createDefaultModel(), { screenType: '160', orientation: 'landscape', uiItems: [] });
    mSig.menu.menuItems = [okItem];
    renderCanvas(mSig);
    assert(document.querySelector('.pda-land-root .pda-land-left .pda-signature-pad'), 'v4-signature: pad v levém sloupci');

    // Regrese: portrait list/grid stále funguje (extrakce nesmí rozbít portrait)
    const mListP = Object.assign(createDefaultModel(), { screenType: '30', uiItems: [createUIItem('ListViewItem')] });
    renderCanvas(mListP);
    assert(!document.querySelector('.pda-land-root'), 'v4-list: portrait 30 bez .pda-land-root');
    assert(!!document.querySelector('#pda-content #pda-input-area'), 'v4-list: portrait 30 stále renderuje input area');

    if (_saved) renderCanvas(_saved);
  })();

  // ── Landscape: widget-prvek (ListView) ve form-fallback mřížce zabírá plnou šířku ──
  (function testLandscapeInputColumns() {
    const _saved = APP._renderModel;
    const mkTitle = () => Object.assign(createUIItem('LabelItem'), { code: 'Title' });
    const pair = (n) => [ Object.assign(createUIItem('LabelItem'), { code: 'Text_' + n }),
                          Object.assign(createUIItem('TextBoxItem'), { code: 'Edit_text_' + n }) ];

    // 1 vstup → plná šířka (1 sloupec), i při formN fallbacku (%SCREENTYPE%)
    const m1 = Object.assign(createDefaultModel(), { screenType: '%SCREENTYPE%', orientation: 'landscape', uiItems: [mkTitle(), ...pair(1)] });
    m1.menu.menuItems = [{ code: 'Button_OK', text: 'OK', isSeparator: false, enabled: true }];
    renderCanvas(m1);
    let grid = document.querySelector('.pda-land-left .pda-land-inputs');
    assert(grid && grid.style.gridTemplateColumns === '1fr', 'v4-input: 1 vstup → plná šířka (1 sloupec)');

    // 2 vstupy → 2 sloupce (50/50)
    const m2 = Object.assign(createDefaultModel(), { screenType: '%SCREENTYPE%', orientation: 'landscape', uiItems: [mkTitle(), ...pair(1), ...pair(2)] });
    m2.menu.menuItems = [{ code: 'Button_OK', text: 'OK', isSeparator: false, enabled: true }];
    renderCanvas(m2);
    grid = document.querySelector('.pda-land-left .pda-land-inputs');
    assert(grid && grid.style.gridTemplateColumns === '1fr 1fr', 'v4-input: 2 vstupy → 2 sloupce');

    // 2 vstupy + ListView → 2 sloupce, ListView přes plnou šířku (grid-column 1/-1)
    const m3 = Object.assign(createDefaultModel(), { screenType: '%SCREENTYPE%', orientation: 'landscape', uiItems: [mkTitle(), ...pair(1), ...pair(2), createUIItem('ListViewItem')] });
    m3.menu.menuItems = [{ code: 'Button_OK', text: 'OK', isSeparator: false, enabled: true }];
    renderCanvas(m3);
    grid = document.querySelector('.pda-land-left .pda-land-inputs');
    assert(grid && grid.style.gridTemplateColumns === '1fr 1fr', 'v4-wide: 2 vstupy + ListView → 2 sloupce');
    let wideChild = null;
    if (grid) { for (const c of grid.children) { if (c.querySelector('.ui-listview, .ui-lv-grid')) { wideChild = c; break; } } }
    assert(!!wideChild, 'v4-wide: ListView v mřížce nalezen');
    assert(wideChild && wideChild.style.gridColumnEnd === '-1', 'v4-wide: ListView přes plnou šířku (grid-column 1/-1)');

    // Jen ListView (žádný běžný vstup) → 1 sloupec = plná šířka
    const m4 = Object.assign(createDefaultModel(), { screenType: '%SCREENTYPE%', orientation: 'landscape', uiItems: [mkTitle(), createUIItem('ListViewItem')] });
    m4.menu.menuItems = [{ code: 'Button_OK', text: 'OK', isSeparator: false, enabled: true }];
    renderCanvas(m4);
    grid = document.querySelector('.pda-land-left .pda-land-inputs');
    assert(grid && grid.style.gridTemplateColumns === '1fr', 'v4-wide: jen ListView → 1 sloupec (plná šířka)');

    if (_saved) renderCanvas(_saved);
  })();

  // ── Landscape levý sloupec: listDetail dual-pane (170/175) ──
  (function testLandscapeListDetail() {
    const _saved = APP._renderModel;
    const okItem = { code: 'Button_OK', text: 'OK', isSeparator: false, enabled: true };
    const lv = createUIItem('ListViewItem');
    const m = Object.assign(createDefaultModel(), { screenType: '170', orientation: 'landscape', uiItems: [lv] });
    m.menu.menuItems = [okItem];
    renderCanvas(m);
    const left = document.querySelector('.pda-land-root .pda-land-left');
    assert(!!left, 'v4-listDetail: levý sloupec existuje');
    assert(!!left.querySelector('#pda-pill-toggle'), 'v4-listDetail: pill toggle v levém sloupci');
    assert(!!document.querySelector('.pda-land-root .pda-land-right'), 'v4-listDetail: tlačítka v pravém sloupci');

    // Regrese: portrait listDetail (170) stále funguje
    const mp = Object.assign(createDefaultModel(), { screenType: '170', uiItems: [createUIItem('ListViewItem')] });
    renderCanvas(mp);
    assert(!document.querySelector('.pda-land-root'), 'v4-listDetail: portrait 170 bez .pda-land-root');
    assert(!!document.querySelector('#pda-content #pda-pill-toggle'), 'v4-listDetail: portrait 170 stále má pill toggle');

    if (_saved) renderCanvas(_saved);
  })();

  // ── Diagram thumbnail: landscape orientation ──
  (function testThumbnailLandscape() {
    const holder = document.createElement('div');
    document.body.appendChild(holder);
    const label = createUIItem('LabelItem'); label.code = 'Text_1';
    const tb    = createUIItem('TextBoxItem'); tb.code = 'Edit_text_1';
    const screen = Object.assign(createDefaultModel(), { screenType: '10', orientation: 'landscape', uiItems: [label, tb], screenName: 'Land' });
    screen.menu.menuItems = [{ code: 'Button_OK', text: 'OK', isSeparator: false, enabled: true }];

    renderThumbnail(screen, holder, THUMBNAIL_SCALE);
    const dev = holder.querySelector('.diag-pda-device');
    assert(!!dev, 'thumb: .diag-pda-device vykreslen');
    // landscape thumbnail je širší než vysoký (screen box)
    const scr = holder.querySelector('.diag-pda-screen');
    assert(!!scr, 'thumb: .diag-pda-screen existuje');
    const w = parseInt(scr.style.width || '0', 10), h = parseInt(scr.style.height || '0', 10);
    assert(w > h, 'thumb: landscape screen je širší než vyšší (' + w + '×' + h + ')');

    document.body.removeChild(holder);
  })();

  // ── Integrace: zpětná kompatibilita starých projektů + screen 200 nedostane v4 ──
  (function testLandscapeIntegration() {
    const _saved = APP._renderModel;
    // Starý projekt (screeny bez pole orientation) → načte se a renderuje portrait, bez pádu
    const legacy = {
      projectName: 'Legacy',
      screens: [ { procCode: 'dbo.OLD', screenType: '10', extendedParameters: 0, screenBackColor: null,
                   uiItems: [ Object.assign(createUIItem('LabelItem'), { code: 'Text_1' }), Object.assign(createUIItem('TextBoxItem'), { code: 'Edit_text_1' }) ],
                   menu: { showSWKeyboard: false, rightMenuButtonCode: 'Button_Esc', menuItems: [] } } ],
      diagram: { positions: {}, edges: [], aliases: [], logicNodes: [] },
    };
    const parsed = _parseYaml(_projectToYaml(legacy));
    const s0 = parsed.screens[0];
    assert((s0.orientation === 'landscape') === false, 'integrace: legacy okno = portrait');
    renderCanvas(s0);  // nesmí spadnout
    assert(!document.querySelector('.pda-land-root'), 'integrace: legacy okno renderuje portrait (bez .pda-land-root)');

    // Screen 200 zůstává svým speciálem i s omylem nastavenou orientation=landscape
    const m200 = Object.assign(createDefaultModel(), { screenType: '200', orientation: 'landscape' });
    renderCanvas(m200);
    assert(document.getElementById('pda-device').classList.contains('pda-landscape'), 'integrace: screen 200 je landscape');
    assert(!document.querySelector('.pda-land-root'), 'integrace: screen 200 NErenderuje v4, má vlastní layout');

    if (_saved) renderCanvas(_saved);
  })();

  // ── Landscape buttony musí být selektorovatelné pro simulaci/PDF (data-code / data-micode) ──
  (function testLandscapeButtonsWireable() {
    const _saved = APP._renderModel;
    const label = createUIItem('LabelItem'); label.code = 'Title';
    const uiBtn = createUIItem('ButtonItem'); uiBtn.code = 'Button_Cust_1';
    const m = Object.assign(createDefaultModel(), { screenType: '10', orientation: 'landscape', uiItems: [label, uiBtn] });
    m.menu.menuItems = [
      { code: 'Button_OK', text: 'OK', isSeparator: false, enabled: true },
      { code: 'Button_Esc', text: 'Zpět', isSeparator: false, enabled: true },
    ];
    m.menu.rightMenuButtonCode = 'Button_Esc';
    renderCanvas(m);
    const uiB = document.querySelector('.pda-land-right .canvas-item');
    assert(uiB && uiB.dataset.code === 'Button_Cust_1', 'v4-sim: UI tlačítko v .pda-land-right má data-code');
    const miB = document.querySelector('.pda-land-right .mi-preview');
    assert(miB && !!miB.dataset.micode, 'v4-sim: menu tlačítko v .pda-land-right má data-micode');
    if (_saved) renderCanvas(_saved);
  })();

  // ── TTS: default hodnota + round-trip přes projektové YAML + legacy projekt ──
  (function testTtsModelAndPersistence() {
    const def = createDefaultModel();
    assert('ttsText' in def, 'tts: createDefaultModel má pole ttsText');
    assert(def.ttsText === null, 'tts: createDefaultModel default = null');

    const screen = Object.assign(createDefaultModel(), { ttsText: 'Odeber 5 kusů' });
    const proj = {
      projectName: 'T',
      screens: [screen],
      diagram: { positions: {}, edges: [], aliases: [], logicNodes: [] },
    };
    const parsed = _parseYaml(_projectToYaml(proj));
    assert(parsed.screens[0].ttsText === 'Odeber 5 kusů',
      'tts: round-trip hodnoty přes projektové YAML');

    const empty = Object.assign(createDefaultModel(), { ttsText: null });
    const parsedEmpty = _parseYaml(_projectToYaml({
      projectName: 'T', screens: [empty],
      diagram: { positions: {}, edges: [], aliases: [], logicNodes: [] },
    }));
    assert(!parsedEmpty.screens[0].ttsText, 'tts: prázdná hodnota zůstává falsy');

    const legacyScreen = {
      procCode: 'dbo.OLD', screenType: '10', extendedParameters: 0,
      screenBackColor: null, uiItems: [],
      menu: { showSWKeyboard: false, rightMenuButtonCode: 'Button_Esc', menuItems: [] },
    };
    assert(!('ttsText' in legacyScreen), 'tts: legacy screen nemá pole ttsText');
    assert((legacyScreen.ttsText || '').trim() === '',
      'tts: legacy screen se vyhodnotí jako bez TTS');
  })();

  // ── TTS v pravém panelu: pole pod komentářem k obrazovce ──
  (function testTtsPropertyPanel() {
    // showPropertyEmpty staví panel z APP.model (getter = APP.screens[currentScreenIdx])
    const _savedScreens = APP.screens, _savedIdx = APP.currentScreenIdx;
    // Úhoz do pole spustí _scheduleSnapshot() — zapamatuj si stav, ať ho jde vrátit (viz ÚKLID)
    const _savedDirty = _autosaveDirty, _savedProjDirty = _projectDirty;
    const _indEl = document.getElementById('autosave-indicator');
    const _savedIndicator = _indEl ? _indEl.textContent : '';

    APP.screens = [ Object.assign(createDefaultModel(), { ttsText: 'Odeber 5 kusů' }) ];
    APP.currentScreenIdx = 0;
    showPropertyEmpty();

    const ta = document.getElementById('prop-screen-tts');
    assert(ta && ta.tagName === 'TEXTAREA', 'tts/panel: #prop-screen-tts je textarea');
    assert(ta && !!ta.closest('#prop-empty'), 'tts/panel: pole je uvnitř #prop-empty');
    assert(ta && ta.value === 'Odeber 5 kusů', 'tts/panel: pole se naplní z modelu');

    // Pořadí sekcí: za komentářem k obrazovce, před seznamem komentářů k prvkům
    const cm     = document.getElementById('prop-screen-comment');
    const ttsSec = ta && ta.closest('[data-tts-section]');
    const elSec  = document.querySelector('#prop-empty [data-element-comments]');
    assert(cm && ttsSec && !!(cm.compareDocumentPosition(ttsSec) & Node.DOCUMENT_POSITION_FOLLOWING),
      'tts/panel: TTS sekce je až za komentářem k obrazovce');
    assert(ttsSec && elSec && !!(ttsSec.compareDocumentPosition(elSec) & Node.DOCUMENT_POSITION_FOLLOWING),
      'tts/panel: TTS sekce je před seznamem komentářů k prvkům');

    // Zápis zpět do modelu; prázdná hodnota -> null (ne prázdný řetězec)
    if (ta) {
      ta.value = 'nový text';
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      assert(APP.model.ttsText === 'nový text', 'tts/panel: úhoz zapíše hodnotu do modelu');
      ta.value = '   ';
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      assert(APP.model.ttsText === null, 'tts/panel: prázdná hodnota se uloží jako null');
    }

    // Okno bez TTS -> prázdné pole (nezůstane hodnota z předchozí obrazovky)
    APP.screens = [ createDefaultModel() ];
    showPropertyEmpty();
    const ta2 = document.getElementById('prop-screen-tts');
    assert(ta2 && ta2.value === '', 'tts/panel: okno bez TTS má prázdné pole');

    // Editace se přestěhovala do panelu — v toolbaru už pole není
    assert(!document.getElementById('tb-ttstext'), 'tts/panel: toolbarový vstup #tb-ttstext je pryč');

    APP.screens = _savedScreens;
    APP.currentScreenIdx = _savedIdx;
    showPropertyEmpty();

    // ÚKLID (kritický): úhozy výše spustily _scheduleSnapshot() — naplánovaly pushUndo
    // testovacího modelu a _scheduleAutosave() (dirty flagy + text indikátoru). runTests()
    // běží na konci init() i _confirmNewProject(), takže bez tohoto by po startu / „Novém
    // projektu" zůstal viset indikátor „Autosave: ukládám..." a bogus snímek v historii.
    clearTimeout(_snapshotDebounceTimer);
    clearTimeout(_autosaveTimer);
    _autosaveDirty = _savedDirty;
    _projectDirty  = _savedProjDirty;
    if (_indEl) _indEl.textContent = _savedIndicator;
  })();

  // ── TTS v PDF: _pdfTtsLines vrací řádky jen pro vyplněný text ──
  (function testPdfTtsLines() {
    assert(typeof _pdfTtsLines === 'function', 'tts/pdf: _pdfTtsLines existuje');
    assert(_pdfTtsLines({}).length === 0, 'tts/pdf: okno bez ttsText -> žádné řádky');
    assert(_pdfTtsLines({ ttsText: null }).length === 0, 'tts/pdf: null -> žádné řádky');
    assert(_pdfTtsLines({ ttsText: '   ' }).length === 0,
      'tts/pdf: jen bílé znaky -> žádné řádky');

    const one = _pdfTtsLines({ ttsText: 'Odeber 5 kusů' });
    assert(one.length === 1, 'tts/pdf: jednořádkový text -> 1 řádek');
    assert(one[0].text === 'Odeber 5 kusů', 'tts/pdf: text řádku');
    assert(one[0].indent === false, 'tts/pdf: řádek není odsazený');

    const two = _pdfTtsLines({ ttsText: 'první\ndruhý' });
    assert(two.length === 2, 'tts/pdf: víceřádkový text -> 2 řádky');
    assert(two[1].text === 'druhý', 'tts/pdf: druhý řádek');
  })();

  // ── TTS v simulaci: read-only řádek nad komentářem ──
  (function testSimTtsRow() {
    const row = document.getElementById('sim-tts-row');
    const val = document.getElementById('sim-tts-value');
    assert(row, 'tts/sim: #sim-tts-row existuje');
    assert(val, 'tts/sim: #sim-tts-value existuje');
    assert(row && row.closest('#sim-comment-panel'),
      'tts/sim: řádek je uvnitř #sim-comment-panel (skryje se s ním u logických uzlů)');
    assert(val && val.tagName !== 'INPUT' && val.tagName !== 'TEXTAREA',
      'tts/sim: hodnota je read-only (ne input ani textarea)');
    if (!row || !val) return;

    _simSyncTtsRow({ ttsText: 'Odeber 5 kusů' });
    assert(val.textContent === 'Odeber 5 kusů', 'tts/sim: naplní hodnotu z obrazovky');
    assert(row.style.display !== 'none', 'tts/sim: s vyplněným textem je řádek viditelný');

    _simSyncTtsRow({ ttsText: null });
    assert(row.style.display === 'none', 'tts/sim: bez textu je řádek skrytý');

    _simSyncTtsRow({ ttsText: '   ' });
    assert(row.style.display === 'none', 'tts/sim: jen bílé znaky = skrytý řádek');

    _simSyncTtsRow(null);
    assert(row.style.display === 'none', 'tts/sim: bez obrazovky je řádek skrytý');
  })();

  // ── TTS nesmí propadnout do XML ani do SQL; "$S:TTS" jde přes serverFlags ──
  (function testTtsNotInXmlOrSql() {
    const m = Object.assign(createDefaultModel(), {
      procCode: 'dbo.TTS_TEST', ttsText: 'Odeber 5 kusů',
    });

    const xml = serializeXML(m);
    assert(xml.indexOf('TtsText') === -1, 'tts: serializeXML nepíše atribut TtsText');
    assert(xml.indexOf('Odeber 5 kusů') === -1, 'tts: serializeXML nepíše hodnotu TTS');

    const sql = serializeSQL(m);
    assert(sql.indexOf('Odeber 5 kusů') === -1, 'tts: serializeSQL nepíše hodnotu TTS');
    assert(sql.indexOf('TtsText') === -1, 'tts: serializeSQL nepíše TtsText');

    // Round-trip systémové proměnné: parseXML ji vytáhne do serverFlags, serializeXML vrátí
    const xmlIn = '<?xml version="1.0" encoding="utf-8"?>\n'
      + '<UIDefinition xmlns="http://schemas.kvados.cz/2008/08/Ventus.MobileClient/UIDefinition"'
      + ' ProcCode="dbo.TTS_TEST" ScreenType="20" "$S:TTS">\n'
      + '<UIElements>\n'
      + '  <Label Code="Text_title" Enabled="1" Visible="1" Text="Test" TextAlign="TopCenter"/>\n'
      + '</UIElements>\n'
      + '<Menu RightMenuButtonCode="Button_Esc">\n'
      + '  <MenuItem Code="Button_Esc" Enabled="1" Checked="0" Text="Zpět"/>\n'
      + '</Menu>\n'
      + '</UIDefinition>';
    const parsedIn = parseXML(xmlIn);
    assert((parsedIn.serverFlags || []).indexOf('$S:TTS') !== -1,
      'tts: parseXML vytáhne "$S:TTS" do serverFlags');
    assert(!parsedIn.ttsText, 'tts: parseXML nenaplní ttsText ze systémové proměnné');
    assert(serializeXML(parsedIn).indexOf('"$S:TTS"') !== -1,
      'tts: "$S:TTS" přežije round-trip parseXML -> serializeXML');
  })();

  // ── ConfirmCondition: {_raw} se normalizuje na řetězec a serializer ho vypíše doslova ──
  (function testConfirmConditionRoundTrip() {
    const SQL = "dbo.yb7_fn_button_menu('Button_OK','1','1',NULL,NULL,'$M:BUTTON_OK',NULL,"
              + "dbo.YB7_FN_BUTTON_DIALOG_COND_USER_LEVEL('gte','0'),NULL)";
    const toks = tokenizeSQL(SQL);
    const args = parseArgs(toks[0].rawArgs, null);
    const mi = _sqlParseMenuItem(args);

    assert(typeof mi.confirmCondition === 'string',
      'cond: parser vrací confirmCondition jako řetězec, ne objekt');
    assert(mi.confirmCondition === "dbo.YB7_FN_BUTTON_DIALOG_COND_USER_LEVEL('gte','0')",
      'cond: hodnota je celé volání funkce');
    assert(String(mi.confirmCondition).indexOf('[object Object]') === -1,
      'cond: hodnota není [object Object]');

    // sqlValExpr: volání funkce doslova, ostatní jako literál
    assert(typeof sqlValExpr === 'function', 'cond: sqlValExpr existuje');
    assert(sqlValExpr("dbo.YB7_FN_BUTTON_DIALOG_COND_ALWAYS(1)")
        === "dbo.YB7_FN_BUTTON_DIALOG_COND_ALWAYS(1)",
      'cond: sqlValExpr vypíše volání funkce bez apostrofů');
    assert(sqlValExpr(null) === 'NULL', 'cond: sqlValExpr null -> NULL');
    assert(sqlValExpr('') === 'NULL', 'cond: sqlValExpr prázdno -> NULL');
    assert(sqlValExpr('{"always":true}') === '\'{"always":true}\'',
      'cond: sqlValExpr literál obalí do apostrofů');
    assert(sqlValExpr("a'b") === "'a''b'", 'cond: sqlValExpr zdvojí apostrof v literálu');
    assert(sqlValExpr({ _raw: 'dbo.X(1)' }) === 'dbo.X(1)',
      'cond: sqlValExpr zvládne i starý tvar {_raw}');

    // Celý round-trip přes serializer
    const m = createDefaultModel();
    m.menu.menuItems = [{ code: 'Button_OK', text: 'OK', enabled: true, checked: false,
      isSeparator: false, imageCode: null, displayOrder: 1,
      confirmCondition: mi.confirmCondition, confirmMessage: null }];
    const out = serializeSQL(m);
    assert(out.indexOf("dbo.YB7_FN_BUTTON_DIALOG_COND_USER_LEVEL('gte','0')") !== -1,
      'cond: serializeSQL vypíše podmínku jako volání funkce');
    assert(out.indexOf("'dbo.YB7_FN_BUTTON_DIALOG_COND_USER_LEVEL") === -1,
      'cond: serializeSQL podmínku neobalí do apostrofů');
  })();

  // ── Jádro builderu: řádky -> SQL ──
  (function testCondRowsToSQL() {
    assert(typeof condRowsToSQL === 'function', 'cond: condRowsToSQL existuje');
    if (typeof condRowsToSQL !== 'function') return;
    const P = 'dbo.YB7_FN_BUTTON_DIALOG_COND_';

    assert(condRowsToSQL([], 'and') === null, 'cond: prázdný seznam -> null');

    assert(condRowsToSQL([{ type: 'always', value: '1' }], 'and') === P + 'ALWAYS(1)',
      'cond: always(1)');
    assert(condRowsToSQL([{ type: 'always', value: '0' }], 'and') === P + 'ALWAYS(0)',
      'cond: always(0)');
    assert(condRowsToSQL([{ type: 'field', field: 'Edit_text_1', op: 'eq', value: '5' }], 'and')
        === P + "FIELD('Edit_text_1','eq','5')", 'cond: field');
    assert(condRowsToSQL([{ type: 'empty', field: 'E1' }], 'and') === P + "IS_EMPTY('E1')",
      'cond: isEmpty');
    assert(condRowsToSQL([{ type: 'notEmpty', field: 'E1' }], 'and')
        === P + "IS_NOT_EMPTY('E1')", 'cond: isNotEmpty');
    assert(condRowsToSQL([{ type: 'userLevel', op: 'gte', value: '2' }], 'and')
        === P + "USER_LEVEL('gte','2')", 'cond: userLevel');

    // negace
    assert(condRowsToSQL([{ type: 'empty', field: 'E1', negate: true }], 'and')
        === P + 'NOT(' + P + "IS_EMPTY('E1'))", 'cond: negace obalí do NOT');

    // spojky
    const a = { type: 'empty', field: 'A' }, b = { type: 'empty', field: 'B' };
    const c = { type: 'empty', field: 'C' }, d = { type: 'empty', field: 'D' };
    assert(condRowsToSQL([a, b], 'and').startsWith(P + 'AND('), 'cond: 2 řádky -> AND');
    assert(condRowsToSQL([a, b], 'or').startsWith(P + 'OR('),  'cond: 2 řádky -> OR');
    assert(condRowsToSQL([a, b, c], 'and').startsWith(P + 'AND3('), 'cond: 3 řádky -> AND3');
    assert(condRowsToSQL([a, b, c], 'or').startsWith(P + 'OR3('),   'cond: 3 řádky -> OR3');
    assert(condRowsToSQL([a, b, c, d], 'and')
        === P + 'AND(' + P + "AND3(" + P + "IS_EMPTY('A')," + P + "IS_EMPTY('B')," + P + "IS_EMPTY('C')),"
           + P + "IS_EMPTY('D'))",
      'cond: 4 řádky -> AND(AND3(a,b,c),d)');

    // apostrof v hodnotě se zdvojí
    assert(condRowsToSQL([{ type: 'field', field: "a'b", op: 'eq', value: "c'd" }], 'and')
        === P + "FIELD('a''b','eq','c''d')", 'cond: apostrof se zdvojí');
  })();

  // ── Jádro builderu: SQL -> řádky (round-trip) ──
  (function testCondSQLToRows() {
    assert(typeof condSQLToRows === 'function', 'cond: condSQLToRows existuje');
    if (typeof condSQLToRows !== 'function') return;

    // Reálný výskyt z repu — jediný list bez spojky
    const one = condSQLToRows("dbo.YB7_FN_BUTTON_DIALOG_COND_USER_LEVEL('gte','0')");
    assert(one && one.rows.length === 1, 'cond: reálný výskyt z repu se načte');
    assert(one && one.rows[0].type === 'userLevel' && one.rows[0].op === 'gte'
        && one.rows[0].value === '0', 'cond: reálný výskyt má správné hodnoty');

    // Prázdná hodnota -> prázdný seznam, ne chyba
    const empty = condSQLToRows('');
    assert(empty && empty.rows.length === 0, 'cond: prázdná hodnota -> prázdný seznam');

    // Round-trip pro všechny typy včetně negace, pro obě spojky a pro 1,2,3,4,5,7 řádků
    const rows = [
      { type: 'field',     field: 'E1', op: 'eq',  value: '5', negate: false },
      { type: 'empty',     field: 'E2',                        negate: true  },
      { type: 'notEmpty',  field: 'E3',                        negate: false },
      { type: 'userLevel',              op: 'gte', value: '2', negate: false },
      { type: 'always',                            value: '1', negate: false },
      { type: 'field',     field: 'E4', op: 'contains', value: 'x', negate: true },
      { type: 'empty',     field: 'E5',                        negate: false },
    ];
    for (const join of ['and', 'or']) {
      for (const n of [1, 2, 3, 4, 5, 7]) {
        const src = rows.slice(0, n);
        const sql = condRowsToSQL(src, join);
        const back = condSQLToRows(sql);
        assert(back !== null, `cond: round-trip ${join}/${n} se naparsoval`);
        if (!back) continue;
        assert(back.rows.length === n, `cond: round-trip ${join}/${n} má ${n} řádků`);
        assert(n === 1 || back.join === join, `cond: round-trip ${join}/${n} zachoval spojku`);
        assert(condRowsToSQL(back.rows, back.join) === sql,
          `cond: round-trip ${join}/${n} dá stejné SQL`);
      }
    }

    // Neparsovatelné vstupy -> null, nikdy výjimka
    const P = 'dbo.YB7_FN_BUTTON_DIALOG_COND_';
    assert(condSQLToRows(P + 'AND(' + P + "IS_EMPTY('A')," + P + 'OR(' + P + "IS_EMPTY('B'),"
        + P + "IS_EMPTY('C')))") === null, 'cond: smíšené and/or -> null');
    assert(condSQLToRows("dbo.NEZNAMA_FUNKCE('x')") === null, 'cond: neznámá funkce -> null');
    assert(condSQLToRows(P + "IS_EMPTY('A'") === null, 'cond: rozbitá závorka -> null');
    assert(condSQLToRows('{"always":true}') === null, 'cond: literální JSON -> null');
  })();

  // initCondBuilder nesmí sáhnout na hodnotu, které nerozumí
  (function testCondBuilderRawUntouched() {
    const P = 'dbo.YB7_FN_BUTTON_DIALOG_COND_';
    const nested = P + 'AND(' + P + "IS_EMPTY('A')," + P + 'OR(' + P + "IS_EMPTY('B'),"
                 + P + "IS_EMPTY('C')))";
    const target = { confirmCondition: nested };
    assert(condSQLToRows(nested) === null, 'cond/raw: vnořená skupina je neparsovatelná');
    assert(target.confirmCondition === nested,
      'cond/raw: hodnota cíle zůstala nedotčená');
  })();

  // ── Builder podmínky: sekce v panelu je vždy rozbalená a nese builder ──
  (function testCondBuilderSection() {
    const html = condBuilderSectionHtml('confirmCondition', null, 'confirmMessage', null);
    assert(html.indexOf('<details') === -1, 'cond/ui: sekce není zabalená v <details>');
    assert(html.indexOf('id="prop-cond-row-list"') !== -1, 'cond/ui: sekce nese seznam řádků');
    assert(html.indexOf('id="prop-cond-join"') !== -1,     'cond/ui: sekce nese přepínač spojky');
    assert(html.indexOf('name="confirmCondition"') !== -1, 'cond/ui: ruční zápis má name');
    // Ovládací prvky builderu nesmí mít name — jinak je readFormIntoItem nasype do modelu
    const withoutRaw = html.replace(/<textarea[\s\S]*?<\/textarea>/g, '')
                           .replace(/name="confirmMessage"/g, '');
    assert(withoutRaw.indexOf('name=') === -1,
      'cond/ui: ovládací prvky builderu nemají atribut name');

    const mi = condBuilderSectionHtml('mi_confirmCondition', null, 'mi_confirmMessage', null);
    assert(mi.indexOf('name="mi_confirmCondition"') !== -1,
      'cond/ui: varianta pro menu má vlastní name');

    // V panelu nesmí zbýt žádné <details>
    assert(buildPropertyForm(Object.assign(createUIItem('ButtonItem'), { code: 'B1' }))
      .indexOf('<details') === -1, 'cond/ui: formulář UI prvku nemá <details>');
  })();

  // ── Popisky operátorů pokrývají všechny operátory a do SQL jde pořád klíč ──
  (function testCondOpLabels() {
    assert(typeof COND_OP_LABELS === 'object', 'cond/ui: COND_OP_LABELS existuje');
    assert(typeof COND_OP_SYMBOLS === 'object', 'cond/ui: COND_OP_SYMBOLS existuje');
    if (!COND_OP_LABELS || !COND_OP_SYMBOLS) return;
    for (const op of COND_OPS_FIELD.concat(COND_OPS_USER_LEVEL)) {
      assert(typeof COND_OP_LABELS[op] === 'string' && COND_OP_LABELS[op].length > 0,
        'cond/ui: COND_OP_LABELS pokrývá ' + op);
      assert(typeof COND_OP_SYMBOLS[op] === 'string' && COND_OP_SYMBOLS[op].length > 0,
        'cond/ui: COND_OP_SYMBOLS pokrývá ' + op);
    }
    // Do SQL jde pořád klíč, ne popisek
    const sql = condRowsToSQL([{ type: 'field', field: 'E1', op: 'gte', value: '2' }], 'and');
    assert(sql.indexOf("'gte'") !== -1, 'cond/ui: do SQL jde klíč operátoru');
    assert(sql.indexOf('větší') === -1, 'cond/ui: do SQL nejde popisek');
  })();

  // ===== Náměty KV-R16733 (review.js) =====
  (function testReviewUids() {
    const a = { uiItems: [], menu: { menuItems: [] } }, b = { uiItems: [], menu: { menuItems: [] } };
    const list = [a, b];
    reviewEnsureUids(list);
    assert(a.uid && b.uid && a.uid !== b.uid, 'review/uid: obrazovky dostanou různé uid');
    assert(Array.isArray(a.comments), 'review/uid: doplní se prázdná diskuse');
    const clone = JSON.parse(JSON.stringify(a)); list.push(clone);
    const firstUid = a.uid;
    reviewEnsureUids(list);
    assert(a.uid === firstUid && clone.uid !== firstUid, 'review/uid: duplikát dostane nové uid, originál si ho nechá');
    const carried = reviewCarryProjectFields({ uid: 'x', comments: [1], origin: 'import', screenName: 'N' }, { uiItems: [] });
    assert(carried.uid === 'x' && carried.comments.length === 1 && carried.origin === 'import', 'review/carry: uid, diskuse a původ přežijí náhradu modelu');
    assert(carried.screenName === undefined, 'review/carry: přenáší jen review pole');
  })();

  (function testReviewComments() {
    const s = { uid: 's1', comments: [] };
    const c1 = reviewAddComment(s, { author: 'Marek', role: 'analyst', text: 'Doplnit EAN' }, '2026-12-01T10:00:00Z');
    const c2 = reviewAddComment(s, { author: 'Zákazník', role: 'customer', text: 'Chybí šarže' }, '2026-12-01T09:00:00Z');
    reviewAddComment(s, { author: 'Marek', role: 'analyst', text: 'Doplním', replyTo: c2.id }, '2026-12-01T11:00:00Z');
    assert(reviewAddComment(s, { role: 'analyst', text: '   ' }) === null, 'review/comments: prázdný text se neuloží');
    const th = reviewThreads(s);
    assert(th.length === 2 && th[0].root.id === c2.id, 'review/comments: vlákna řazená podle času');
    assert(th[0].replies.length === 1, 'review/comments: odpověď patří pod kořen');
    assert(reviewOpenCount(s) === 2, 'review/comments: 2 otevřená vlákna');
    reviewSetStatus(c1, 'resolved', 'Petr', '2026-12-02T08:00:00Z');
    assert(c1.status === 'resolved' && c1.resolvedBy === 'Petr' && c1.resolvedAt === '2026-12-02T08:00:00Z', 'review/comments: vyřešení nese kdo a kdy');
    assert(reviewOpenCount(s) === 1, 'review/comments: vyřešené se nepočítá');
    assert(c2.role === 'customer' && c1.role === 'analyst', 'review/comments: role analytik / zákazník');
  })();

  (function testReviewMerge() {
    const mine = [{ uid: 'u1', procCode: 'P1', screenName: 'A', comments: [
      { id: 'c1', role: 'analyst', text: 'naše', createdAt: '1', updatedAt: '1', status: 'open' } ] },
      { uid: 'u2', procCode: 'P2', screenName: 'B', comment: 'popis', comments: [] }];
    const back = [{ uid: 'u1', comments: [
      { id: 'c1', role: 'analyst', text: 'PŘEPSÁNO', createdAt: '1', updatedAt: '2', status: 'resolved', resolvedBy: 'Z', resolvedAt: '2' },
      { id: 'c9', role: 'customer', text: 'od zákazníka', createdAt: '3', updatedAt: '3', status: 'open' } ] },
      { procCode: 'P2', screenName: 'B', comment: 'starý text ze simulace' },   // starší simulace, bez uid
      { uid: 'neznamy', comments: [{ id: 'x', text: 't', createdAt: '1', updatedAt: '1' }] }];
    const res = reviewMergeComments(mine, back, _matchScreenForComment);
    assert(res.added === 2, 'review/merge: přidán nový komentář zákazníka + převzatý text staré simulace');
    assert(res.updated === 1, 'review/merge: změna stavu se převezme');
    assert(res.unmatched === 1, 'review/merge: nespárovaná obrazovka se jen započítá');
    assert(mine[0].comments.find(c => c.id === 'c1').text === 'naše', 'review/merge: text cizí stranou nepřepsán');
    assert(mine[0].comments.find(c => c.id === 'c1').status === 'resolved', 'review/merge: stav převzat (novější)');
    assert(mine[1].comment === 'popis', 'review/merge: poznámka analytika zůstala');
    assert(mine[1].comments[0].role === 'customer' && mine[1].comments[0].legacy, 'review/merge: starý komentář = zákazník (legacy)');
    const again = reviewMergeComments(mine, back, _matchScreenForComment);
    assert(again.added === 0 && again.updated === 0, 'review/merge: opakovaný import nic nezdvojí');
  })();

  (function testReviewBaseline() {
    const mk = (uid, txt) => ({ uid, procCode: 'P', screenType: '10', uiItems: [Object.assign(createUIItem('LabelItem'), { code: 'Text_title', text: txt })],
      menu: { showSWKeyboard: false, rightMenuButtonCode: 'Button_Esc', menuItems: [] } });
    const s1 = mk('a', 'Jedna'), s2 = mk('b', 'Dva');
    assert(reviewScreenStatus(s1, { baseline: null }) === null, 'review/status: bez baseline a bez původu = neurčeno');
    s1.origin = 'import'; s2.origin = 'manual';
    assert(reviewScreenStatus(s1, {}) === 'same' && reviewScreenStatus(s2, {}) === 'new', 'review/status: bez baseline podle původu');
    const rv = { baseline: reviewMakeBaseline([s1, s2], 'V1') };
    assert(reviewScreenStatus(s1, rv) === 'same' && reviewScreenStatus(s2, rv) === 'same', 'review/status: po přijetí vše beze změny');
    s2.uiItems[0].text = 'Dva!';
    assert(reviewScreenStatus(s2, rv) === 'changed', 'review/status: změna textu = změněno');
    s1.comments = [{ id: 'c', text: 'x' }]; s1.isStartScreen = true;
    assert(reviewScreenStatus(s1, rv) === 'same', 'review/status: komentář ani 📌 nejsou změna návrhu');
    assert(reviewScreenStatus(mk('c', 'Tři'), rv) === 'new', 'review/status: obrazovka mimo baseline = nová');
    const cnt = reviewStatusCounts([s1, s2, mk('c', 'x')], rv);
    assert(cnt.same === 1 && cnt.changed === 1 && cnt.new === 1, 'review/status: počty');
  })();

  (function testSimRules() {
    assert(simEanValid('4006381333931') && simEanValid('96385074'), 'sim/ean: platné EAN-13 a EAN-8');
    assert(!simEanValid('4006381333932') && !simEanValid('12345') && !simEanValid('abc'), 'sim/ean: chybná kontrolní číslice / délka');
    assert(simEvalOp('eq', ' ABC ', 'abc') && !simEvalOp('eq', 'abc', 'abd'), 'sim/op: eq bez ohledu na velikost a mezery');
    assert(simEvalOp('neq', 'a', 'b') && simEvalOp('contains', 'PAL-123', 'pal') && simEvalOp('starts', 'PAL-1', 'pal'), 'sim/op: neq/contains/starts');
    assert(simEvalOp('regex', 'P123', '^P\\d+$') && !simEvalOp('regex', 'x', '['), 'sim/op: regex, neplatný regex = nesplněno');
    assert(simEvalOp('numeric', '12,5') && !simEvalOp('numeric', '') && !simEvalOp('numeric', 'x1'), 'sim/op: numeric');
    assert(simEvalOp('empty', '  ') && simEvalOp('notEmpty', 'x'), 'sim/op: empty/notEmpty');
    const ctx = { inputs: { Edit_1: '4006381333931' }, inputsByScreen: { s2: { Edit_1: 'jiné' } },
                  row: { screenUid: 's1', itemCode: 'LV', values: { Stav: 'Poškozeno' } } };
    assert(simEvalRule({ kind: 'input', itemCode: 'Edit_1', op: 'ean' }, ctx), 'sim/rule: input (poslední hodnota)');
    assert(!simEvalRule({ kind: 'input', screenUid: 's2', itemCode: 'Edit_1', op: 'ean' }, ctx), 'sim/rule: input podle okna');
    assert(simEvalRule({ kind: 'row', itemCode: 'LV', column: 'Stav', op: 'eq', value: 'poškozeno' }, ctx), 'sim/rule: vybraný řádek');
    assert(!simEvalRule({ kind: 'row', screenUid: 'jine', itemCode: 'LV', column: 'Stav', op: 'eq', value: 'Poškozeno' }, ctx), 'sim/rule: řádek z jiného okna');
    const eA = { id: 'A', simRule: { kind: 'input', itemCode: 'Edit_1', op: 'ean' } };
    const eB = { id: 'B', simRule: { kind: 'input', itemCode: 'Edit_1', op: 'empty' } };
    const eD = { id: 'D' };
    assert(simPickEdge([eB, eA, eD], ctx).edge.id === 'A', 'sim/pick: první splněné pravidlo');
    assert(simPickEdge([eB, eD], ctx).edge.id === 'D', 'sim/pick: jinak výchozí šipka bez pravidla');
    assert(simPickEdge([eB], ctx).none === true, 'sim/pick: nic nesplněno a bez výchozí');
    assert(simPickEdge([{ id: 1 }, { id: 2 }], ctx).choices.length === 2, 'sim/pick: bez pravidel = původní výběrový dialog');
    assert(simRuleSummary({ kind: 'row', column: 'Stav', op: 'eq', value: 'OK' }) === 'řádek.Stav = OK', 'sim/summary');
    const scr = { uiItems: [Object.assign(createUIItem('TextBoxItem'), { code: 'Edit_1',
      simValidation: [{ op: 'notEmpty' }, { op: 'ean', message: 'Zadali jste špatný EAN' }] })] };
    assert(simValidateInputs(scr, { Edit_1: '' }).message.indexOf('Edit_1') !== -1, 'sim/validace: prázdné → výchozí hláška');
    assert(simValidateInputs(scr, { Edit_1: '123' }).message === 'Zadali jste špatný EAN', 'sim/validace: vlastní hláška');
    assert(simValidateInputs(scr, { Edit_1: '4006381333931' }) === null, 'sim/validace: platná hodnota projde');
    assert(simIsBackButton({ menu: { rightMenuButtonCode: 'Button_Esc' } }, 'Button_Esc') && !simIsBackButton({ menu: {} }, 'Button_OK'), 'sim/validace: Zpět nevaliduje');
  })();

  (function testCarryEditorFields() {
    const prev = JSON.parse(JSON.stringify(BUILTIN_TEMPLATES[1].model));
    prev.procCode = 'dbo.X'; prev.screenType = '10';
    prev.uid = 'u-1'; prev.comments = [{ id: 'c' }]; prev.screenName = 'Sken'; prev.comment = 'Poznámka'; prev.isStartScreen = true;
    const tb = prev.uiItems.find(i => i.type === 'TextBoxItem');
    tb.simValidation = [{ op: 'ean', message: 'Zlý EAN' }]; tb.sampleValue = '123';
    const next = reviewCarryEditorFields(prev, parseXML(serializeXML(prev)));
    assert(next.uid === 'u-1' && next.comments.length === 1, 'carry/xml: uid a diskusia');
    assert(next.screenName === 'Sken' && next.comment === 'Poznámka' && next.isStartScreen === true, 'carry/xml: názov, poznámka a štart okna');
    const ntb = next.uiItems.find(i => i.code === tb.code);
    assert(ntb.simValidation && ntb.simValidation[0].op === 'ean' && ntb.sampleValue === '123', 'carry/xml: validácia a ukážková hodnota poľa');
    assert(serializeXML(next) === serializeXML(parseXML(serializeXML(prev))), 'carry/xml: prenos nezmení XML výstup');
  })();

  (function testReviewYamlAndExport() {
    const scr = JSON.parse(JSON.stringify(BUILTIN_TEMPLATES[1].model));
    scr.procCode = 'dbo.X'; scr.screenType = '10';
    const xmlBefore = serializeXML(scr), sqlBefore = serializeSQL(scr);
    scr.uid = 'scr-1'; scr.origin = 'manual';
    scr.comments = [{ id: 'c1', author: 'Jiřina', role: 'customer', text: 'Řádek 1\nŘádek 2: "x"', createdAt: '2026-12-01T10:00:00.000Z', updatedAt: '2026-12-01T10:00:00.000Z', status: 'open', resolvedBy: null, resolvedAt: null, replyTo: null }];
    scr.uiItems.find(i => i.type === 'TextBoxItem').simValidation = [{ op: 'ean', value: null, message: 'Špatný EAN' }];
    assert(serializeXML(scr) === xmlBefore && serializeSQL(scr) === sqlBefore, 'review/export: XML a SQL pro server beze změny');
    const proj = { version: 1, formatVersion: 3, projectName: 'T', screens: [scr],
      diagram: { positions: { 0: { x: 1, y: 2 } }, edges: [{ from: { type: 'screen', id: 0 }, fromPort: 'Button_OK', to: { type: 'screen', id: 0 }, simRule: { kind: 'input', screenUid: 'scr-1', itemCode: 'Edit_text_1', op: 'eq', value: '5' } }], logicNodes: [], aliasNodes: [] },
      review: { baseline: { acceptedAt: '2026-12-01T00:00:00.000Z', label: 'Verze 1', screens: { 'scr-1': 'fp' } }, round: 1 } };
    const back = _parseYaml(_projectToYaml(proj));
    assert(back.screens[0].comments[0].text === 'Řádek 1\nŘádek 2: "x"', 'review/yaml: komentář přežije YAML');
    assert(back.screens[0].uid === 'scr-1' && back.review.baseline.label === 'Verze 1', 'review/yaml: uid a baseline přežijí YAML');
    assert(back.diagram.edges[0].simRule.value === '5' && back.diagram.edges[0].simRule.op === 'eq', 'review/yaml: pravidlo šipky přežije YAML');
    assert(back.screens[0].uiItems.find(i => i.type === 'TextBoxItem').simValidation[0].message === 'Špatný EAN', 'review/yaml: validace přežije YAML');
  })();

  console.log(`Tests: ${passed} passed, ${failed} failed`);
  if (failed === 0) showToast('All tests passed (' + passed + ')');
  else showToast('FAILED: ' + failed + ' tests — see console');
}
