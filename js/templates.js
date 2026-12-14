// ===== TEMPLATES =====

const BUILTIN_TEMPLATES = [
  {
    id: 'empty',
    name: 'Prázdná obrazovka',
    description: 'Jen hlavička — ProcCode + ScreenType',
    model: {
      procCode: '%PROCCODE%', screenType: '%SCREENTYPE%', extendedParameters: 0,
      uiItems: [
			 { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem,   type: 'LabelItem',   code: 'Text_title',  text: "dbo.yb7_fn_view_format_text('Nadpis', 'H2')" },
		],
      menu: {
        showSWKeyboard: false, rightMenuButtonCode: 'Button_Esc',
        menuItems: [
          { code: 'Button_OK',  text: 'OK',   enabled: true, checked: true, isSeparator: false, imageCode: null, displayOrder: 1, confirmCondition: null, confirmMessage: null },
          { code: 'Button_Esc', text: 'Zpět', enabled: true, checked: true, isSeparator: false, imageCode: null, displayOrder: 2, confirmCondition: null, confirmMessage: null },
			{ code: 'Button_End', text: 'Konec', enabled: false, checked: false, isSeparator: false, imageCode: null, displayOrder: 3, confirmCondition: null, confirmMessage: null },
        ],
      },
    },
  },
  {
    id: 'simple-form',
    name: 'Vstupní pole',
    description: 'Title + TextBox + OK + Zpět',
    model: {
      procCode: '%PROCCODE%', screenType: '%SCREENTYPE%', extendedParameters: 0,
      uiItems: [
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem,   type: 'LabelItem',   code: 'Text_title',  text: "dbo.yb7_fn_view_format_text('Nadpis', 'H2')" },
		  { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem,   type: 'LabelItem',   code: 'Text_1',  text: 'Text_1' },
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.TextBoxItem, type: 'TextBoxItem', code: 'Edit_text_1', text: '' },
      ],
      menu: {
        showSWKeyboard: false, rightMenuButtonCode: 'Button_Esc',
        menuItems: [
          { code: 'Button_OK',  text: 'OK',   enabled: true, checked: true, isSeparator: false, imageCode: null, displayOrder: 1, confirmCondition: null, confirmMessage: null },
          { code: 'Button_Esc', text: 'Zpět', enabled: true, checked: true, isSeparator: false, imageCode: null, displayOrder: 2, confirmCondition: null, confirmMessage: null },
			{ code: 'Button_End', text: 'Konec', enabled: false, checked: false, isSeparator: false, imageCode: null, displayOrder: 3, confirmCondition: null, confirmMessage: null },
        ],
      },
    },
  },
  {
    id: 'confirm-form',
    name: '2 vstupní pole + dvě tlačítka',
    description: 'Title + 2× TextBox + OK + Zpět + Konec',
    model: {
      procCode: '%PROCCODE%', screenType: '%SCREENTYPE%', extendedParameters: 0,
      uiItems: [
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem,   type: 'LabelItem',   code: 'Text_title',  text: "dbo.yb7_fn_view_format_text('Nadpis', 'H2')" },
		  { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem,   type: 'LabelItem',   code: 'Text_1',  text: 'Text_1' },
		  { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem,   type: 'LabelItem',   code: 'Text_2',  text: 'Text_2' },
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.TextBoxItem, type: 'TextBoxItem', code: 'Edit_text_1', text: '' },
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.TextBoxItem, type: 'TextBoxItem', code: 'Edit_text_2', text: '' },
		  { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.ButtonItem,  type: 'ButtonItem',  code: 'Button_1', text: 'Tlačítko 1' },
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.ButtonItem,  type: 'ButtonItem',  code: 'Button_2', text: 'Tlačítko 2' },
      ],
      menu: {
        showSWKeyboard: false, rightMenuButtonCode: 'Button_Esc',
        menuItems: [
          { code: 'Button_OK',  text: 'OK',    enabled: true, checked: true, isSeparator: false, imageCode: null, displayOrder: 1, confirmCondition: null, confirmMessage: null },
          { code: 'Button_Esc', text: 'Zpět',  enabled: true, checked: true, isSeparator: false, imageCode: null, displayOrder: 2, confirmCondition: null, confirmMessage: null },
          { code: 'Button_End', text: 'Konec', enabled: false, checked: false, isSeparator: false, imageCode: null, displayOrder: 3, confirmCondition: null, confirmMessage: null },
        ],
      },
    },
  },
  {
    id: 'list',
    name: 'Seznam',
    description: 'Title + ListView (3 sloupce) + OK + Zpět',
    model: {
      procCode: '%PROCCODE%', screenType: '%SCREENTYPE%', extendedParameters: 0,
      uiItems: [
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem, type: 'LabelItem', code: 'Text_title', text: "dbo.yb7_fn_view_format_text('Nadpis', 'H2')" },
        {
          ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.ListViewItem,
          type: 'ListViewItem', code: 'ListView_1', text: 'ListView_1',
          columns: [
            { code: 'Col_1', text: 'Sloupec 1', width: null },
            { code: 'Col_2', text: 'Sloupec 2', width: null },
            { code: 'Col_3', text: 'Sloupec 3', width: null },
          ],
        },
      ],
      menu: {
        showSWKeyboard: false, rightMenuButtonCode: 'Button_Esc',
        menuItems: [
          { code: 'Button_OK',  text: 'OK',   enabled: true, checked: true, isSeparator: false, imageCode: null, displayOrder: 1, confirmCondition: null, confirmMessage: null },
          { code: 'Button_Esc', text: 'Zpět', enabled: true, checked: true, isSeparator: false, imageCode: null, displayOrder: 2, confirmCondition: null, confirmMessage: null },
			{ code: 'Button_End', text: 'Konec', enabled: false, checked: false, isSeparator: false, imageCode: null, displayOrder: 3, confirmCondition: null, confirmMessage: null },
        ],
      },
    },
  },
  {
    id: 'screen160',
    name: 'Screen 160 — podpis',
    description: 'Podpisová plocha (signature pad) + OK/Zpět',
    model: {
      procCode: '%PROCCODE%', screenType: '160', extendedParameters: 0,
      uiItems: [
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem, type: 'LabelItem', code: 'Text_title', text: "dbo.yb7_fn_view_format_text('Podpis', 'H2')" },
      ],
      menu: {
        showSWKeyboard: false, rightMenuButtonCode: 'Button_Esc',
        menuItems: [
          { code: 'Button_OK',  text: 'OK',    enabled: true,  checked: true,  isSeparator: false, imageCode: null, displayOrder: 1, confirmCondition: null, confirmMessage: null },
          { code: 'Button_Esc', text: 'Zpět',  enabled: true,  checked: true,  isSeparator: false, imageCode: null, displayOrder: 2, confirmCondition: null, confirmMessage: null },
          { code: 'Button_End', text: 'Konec', enabled: false, checked: false, isSeparator: false, imageCode: null, displayOrder: 3, confirmCondition: null, confirmMessage: null },
        ],
      },
    },
  },
  {
    id: 'screen170',
    name: 'Screen 170 — list + 2× detail input',
    description: 'List (3 sloupce) + 2 Edit pole pro detail mód + OK/Zpět',
    model: {
      procCode: '%PROCCODE%', screenType: '170', extendedParameters: 0,
      uiItems: [
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem, type: 'LabelItem', code: 'Text_title', text: "dbo.yb7_fn_view_format_text('Nadpis', 'H2')" },
        {
          ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.ListViewItem,
          type: 'ListViewItem', code: 'ListView_1', text: 'ListView_1',
          columns: [
            { code: 'Col_1', text: 'Sloupec 1', width: null },
            { code: 'Col_2', text: 'Sloupec 2', width: null },
            { code: 'Col_3', text: 'Sloupec 3', width: null },
          ],
        },
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem,   type: 'LabelItem',   code: 'Text_1',      text: 'Text_1' },
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.TextBoxItem, type: 'TextBoxItem', code: 'Edit_text_1', text: '' },
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem,   type: 'LabelItem',   code: 'Text_2',      text: 'Text_2' },
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.TextBoxItem, type: 'TextBoxItem', code: 'Edit_text_2', text: '' },
      ],
      menu: {
        showSWKeyboard: false, rightMenuButtonCode: 'Button_Esc',
        menuItems: [
          { code: 'Button_OK',  text: 'OK',    enabled: true,  checked: true,  isSeparator: false, imageCode: null, displayOrder: 1, confirmCondition: null, confirmMessage: null },
          { code: 'Button_Esc', text: 'Zpět',  enabled: true,  checked: true,  isSeparator: false, imageCode: null, displayOrder: 2, confirmCondition: null, confirmMessage: null },
          { code: 'Button_End', text: 'Konec', enabled: false, checked: false, isSeparator: false, imageCode: null, displayOrder: 3, confirmCondition: null, confirmMessage: null },
        ],
      },
    },
  },
  {
    id: 'screen175',
    name: 'Screen 175 — list + per-row detail',
    description: 'Stejná struktura jako Screen 170, ale per-record batch (inline input v listu)',
    model: {
      procCode: '%PROCCODE%', screenType: '175', extendedParameters: 0,
      uiItems: [
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem, type: 'LabelItem', code: 'Text_title', text: "dbo.yb7_fn_view_format_text('Nadpis', 'H2')" },
        {
          ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.ListViewItem,
          type: 'ListViewItem', code: 'ListView_1', text: 'ListView_1',
          columns: [
            { code: 'Col_1', text: 'Sloupec 1', width: null },
            { code: 'Col_2', text: 'Sloupec 2', width: null },
            { code: 'Col_3', text: 'Sloupec 3', width: null },
          ],
        },
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem,   type: 'LabelItem',   code: 'Text_1',      text: 'Text_1' },
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.TextBoxItem, type: 'TextBoxItem', code: 'Edit_text_1', text: '' },
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem,   type: 'LabelItem',   code: 'Text_2',      text: 'Text_2' },
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.TextBoxItem, type: 'TextBoxItem', code: 'Edit_text_2', text: '' },
      ],
      menu: {
        showSWKeyboard: false, rightMenuButtonCode: 'Button_Esc',
        menuItems: [
          { code: 'Button_OK',  text: 'OK',    enabled: true,  checked: true,  isSeparator: false, imageCode: null, displayOrder: 1, confirmCondition: null, confirmMessage: null },
          { code: 'Button_Esc', text: 'Zpět',  enabled: true,  checked: true,  isSeparator: false, imageCode: null, displayOrder: 2, confirmCondition: null, confirmMessage: null },
          { code: 'Button_End', text: 'Konec', enabled: false, checked: false, isSeparator: false, imageCode: null, displayOrder: 3, confirmCondition: null, confirmMessage: null },
        ],
      },
    },
  },
	{
    id: 'listButton',
    name: 'Seznam + dvě tlačítka',
    description: 'Title + ListView (3 sloupce) + OK + Zpět + Button_1 + Button_2',
    model: {
      procCode: '%PROCCODE%', screenType: '%SCREENTYPE%', extendedParameters: 0,
      uiItems: [
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem, type: 'LabelItem', code: 'Text_title', text: "dbo.yb7_fn_view_format_text('Nadpis', 'H2')" },
        {
          ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.ListViewItem,
          type: 'ListViewItem', code: 'ListView_1', text: 'ListView_1',
          columns: [
            { code: 'Col_1', text: 'Sloupec 1', width: null },
            { code: 'Col_2', text: 'Sloupec 2', width: null },
            { code: 'Col_3', text: 'Sloupec 3', width: null },
          ],
        },
		  { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.ButtonItem,  type: 'ButtonItem',  code: 'Button_1', text: 'Tlačítko 1' },
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.ButtonItem,  type: 'ButtonItem',  code: 'Button_2', text: 'Tlačítko 2' },
      ],
      menu: {
        showSWKeyboard: false, rightMenuButtonCode: 'Button_Esc',
        menuItems: [
          { code: 'Button_OK',  text: 'OK',   enabled: true, checked: true, isSeparator: false, imageCode: null, displayOrder: 1, confirmCondition: null, confirmMessage: null },
          { code: 'Button_Esc', text: 'Zpět', enabled: true, checked: true, isSeparator: false, imageCode: null, displayOrder: 2, confirmCondition: null, confirmMessage: null },
			{ code: 'Button_End', text: 'Konec', enabled: false, checked: false, isSeparator: false, imageCode: null, displayOrder: 3, confirmCondition: null, confirmMessage: null },
        ],
      },
    },
  },
  {
    id: 'grid',
    name: 'Grid 2-sloupcový',
    description: 'Title + ListView LargeIcon (Code + Label) + OK + Zpět',
    model: {
      procCode: '%PROCCODE%', screenType: '%SCREENTYPE%', extendedParameters: 0,
      uiItems: [
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem, type: 'LabelItem', code: 'Text_title', text: "dbo.yb7_fn_view_format_text('Nadpis', 'H2')" },
        {
          ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.ListViewItem,
          type: 'ListViewItem', code: 'List', text: 'List',
          viewType: 0, imageColumnName: 'picture', returnValueColumnName: 'Code', allowSendNotPresentValues: true,
          columns: [
            { code: 'Code',  text: 'Code',  textAlign: 'Left', width: 0,   confirmEAN: true,  confirm: null },
            { code: 'Label', text: 'Label', textAlign: 'Left', width: 100, confirmEAN: false, confirm: null },
          ],
        },
      ],
      menu: {
        showSWKeyboard: false, rightMenuButtonCode: 'Button_Esc',
        menuItems: [
          { code: 'Button_OK',  text: 'OK',    enabled: true, checked: true, isSeparator: false, imageCode: null, displayOrder: 1, confirmCondition: null, confirmMessage: null },
          { code: 'Button_Esc', text: 'Zpět',  enabled: true, checked: true, isSeparator: false, imageCode: null, displayOrder: 2, confirmCondition: null, confirmMessage: null },
          { code: 'Button_End', text: 'Konec', enabled: false, checked: false, isSeparator: false, imageCode: null, displayOrder: 3, confirmCondition: null, confirmMessage: null },
        ],
      },
    },
  },
  {
    id: 'form-2buttons',
    name: 'Vstupní pole + 2 tlačítka',
    description: 'Title + TextBox + 2× Button v button area + OK/Zpět v menu',
    model: {
      procCode: '%PROCCODE%', screenType: '%SCREENTYPE%', extendedParameters: 0,
      uiItems: [
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem,   type: 'LabelItem',   code: 'Text_title',    text: "dbo.yb7_fn_view_format_text('Nadpis', 'H2')" },
		  { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem,   type: 'LabelItem',   code: 'Text_1',  text: 'Text_1' },
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.TextBoxItem, type: 'TextBoxItem', code: 'Edit_text_1',   text: '' },
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.ButtonItem,  type: 'ButtonItem',  code: 'Button_1', text: 'Tlačítko 1' },
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.ButtonItem,  type: 'ButtonItem',  code: 'Button_2', text: 'Tlačítko 2' },
      ],
      menu: {
        showSWKeyboard: false, rightMenuButtonCode: 'Button_Esc',
        menuItems: [
          { code: 'Button_OK',  text: 'OK',   enabled: true, checked: true, isSeparator: false, imageCode: null, displayOrder: 1, confirmCondition: null, confirmMessage: null },
          { code: 'Button_Esc', text: 'Zpět', enabled: true, checked: true, isSeparator: false, imageCode: null, displayOrder: 2, confirmCondition: null, confirmMessage: null },
			{ code: 'Button_End', text: 'Konec', enabled: false, checked: false, isSeparator: false, imageCode: null, displayOrder: 3, confirmCondition: null, confirmMessage: null },
        ],
      },
    },
  },
  {
    id: 'info-2buttons',
    name: 'Informační obrazovka',
    description: 'Title + Label zprávy + 2× Button (Ano/Ne)',
    model: {
      procCode: '%PROCCODE%', screenType: '%SCREENTYPE%', extendedParameters: 0,
      uiItems: [
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem, type: 'LabelItem', code: 'Text_title',   text: "dbo.yb7_fn_view_format_text('Nadpis', 'H2')" },
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.ButtonItem, type: 'ButtonItem', code: 'Button_1', text: 'Ano' },
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.ButtonItem, type: 'ButtonItem', code: 'Button_2',  text: 'Ne' },
      ],
      menu: {
        showSWKeyboard: false, rightMenuButtonCode: 'Button_Esc',
        menuItems: [
          { code: 'Button_Esc', text: 'Zpět', enabled: true, checked: true, isSeparator: false, imageCode: null, displayOrder: 1, confirmCondition: null, confirmMessage: null },
			{ code: 'Button_End', text: 'Konec', enabled: false, checked: false, isSeparator: false, imageCode: null, displayOrder: 3, confirmCondition: null, confirmMessage: null },
        ],
      },
    },
  },
  {
    name: 'Screen 200 — Základní',
    description: 'Tabletový landscape layout',
    model: {
      procCode: '%PROCCODE%', screenType: '200', extendedParameters: 1,
      uiItems: [
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem, type: 'LabelItem', code: 'Text_title', text: '$A:TITLE', textAlign: 'TopCenter' },
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem, type: 'LabelItem', code: 'Text_upper', text: '$A:TITLE_UPPER', textAlign: 'TopCenter', visualSlots: [] },
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem, type: 'LabelItem', code: 'Text_left', text: '$A:TITLE_LEFT', textAlign: 'TopCenter' },
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem, type: 'LabelItem', code: 'Text_middle', text: "dbo.yb7_fn_view_format_text('Nadpis', 'H2')", textAlign: 'TopCenter' },
      ],
      menu: {
        showSWKeyboard: false, rightMenuButtonCode: 'Button_Esc',
        menuItems: [
          { code: 'Button_OK', enabled: true, checked: true, text: 'OK', isSeparator: false, imageCode: null, displayOrder: 1, confirmCondition: null, confirmMessage: null },
          { code: 'Button_Esc', enabled: true, checked: true, text: 'Zpět', isSeparator: false, imageCode: null, displayOrder: 2, confirmCondition: null, confirmMessage: null },
          { code: 'Button_End', enabled: false, checked: false, text: 'Ukončit', isSeparator: false, imageCode: null, displayOrder: 3, confirmCondition: null, confirmMessage: null },
        ],
      },
    },
  },
  {
    name: 'Screen 200 — s Edit polem',
    description: 'Landscape + 1 vstupní pole',
    model: {
      procCode: '%PROCCODE%', screenType: '200', extendedParameters: 1,
      uiItems: [
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem, type: 'LabelItem', code: 'Text_title', text: '$A:TITLE', textAlign: 'TopCenter' },
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem, type: 'LabelItem', code: 'Text_upper', text: '$A:TITLE_UPPER', textAlign: 'TopCenter', visualSlots: [] },
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem, type: 'LabelItem', code: 'Text_left', text: '$A:TITLE_LEFT', textAlign: 'TopCenter' },
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem, type: 'LabelItem', code: 'Text_middle', text: "dbo.yb7_fn_view_format_text('Nadpis', 'H2')", textAlign: 'TopCenter' },
		  { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem,   type: 'LabelItem',   code: 'Text_1',  text: 'Text_1' },
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.TextBoxItem, type: 'TextBoxItem', code: 'edit_text_1', text: '' },
      ],
      menu: {
        showSWKeyboard: false, rightMenuButtonCode: 'Button_Esc',
        menuItems: [
          { code: 'Button_OK', enabled: true, checked: true, text: 'OK', isSeparator: false, imageCode: null, displayOrder: 1, confirmCondition: null, confirmMessage: null },
          { code: 'Button_Esc', enabled: true, checked: true, text: 'Zpět', isSeparator: false, imageCode: null, displayOrder: 2, confirmCondition: null, confirmMessage: null },
          { code: 'Button_End', enabled: false, checked: false, text: 'Ukončit', isSeparator: false, imageCode: null, displayOrder: 3, confirmCondition: null, confirmMessage: null },
        ],
      },
    },
  },
  {
    name: 'Screen 200 — s Edit poli',
    description: 'Landscape + 2 vstupní pole',
    model: {
      procCode: '%PROCCODE%', screenType: '200', extendedParameters: 1,
      uiItems: [
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem, type: 'LabelItem', code: 'Text_title', text: '$A:TITLE', textAlign: 'TopCenter' },
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem, type: 'LabelItem', code: 'Text_upper', text: '$A:TITLE_UPPER', textAlign: 'TopCenter', visualSlots: [] },
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem, type: 'LabelItem', code: 'Text_left', text: '$A:TITLE_LEFT', textAlign: 'TopCenter' },
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem, type: 'LabelItem', code: 'Text_middle', text: "dbo.yb7_fn_view_format_text('Nadpis', 'H2')", textAlign: 'TopCenter' },
		  { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem,   type: 'LabelItem',   code: 'Text_1',  text: 'Text_1' },
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.TextBoxItem, type: 'TextBoxItem', code: 'edit_text_1', text: '' },
		  { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem,   type: 'LabelItem',   code: 'Text_2',  text: 'Text_2' },
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.TextBoxItem, type: 'TextBoxItem', code: 'edit_text_2', text: '' },
      ],
      menu: {
        showSWKeyboard: false, rightMenuButtonCode: 'Button_Esc',
        menuItems: [
          { code: 'Button_OK', enabled: true, checked: true, text: 'OK', isSeparator: false, imageCode: null, displayOrder: 1, confirmCondition: null, confirmMessage: null },
          { code: 'Button_Esc', enabled: true, checked: true, text: 'Zpět', isSeparator: false, imageCode: null, displayOrder: 2, confirmCondition: null, confirmMessage: null },
          { code: 'Button_End', enabled: false, checked: false, text: 'Ukončit', isSeparator: false, imageCode: null, displayOrder: 3, confirmCondition: null, confirmMessage: null },
        ],
      },
    },
  },
  {
    name: 'Screen 200 — s Gridem',
    description: 'Landscape + grid ikon',
    model: {
      procCode: '%PROCCODE%', screenType: '200', extendedParameters: 1,
      uiItems: [
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem, type: 'LabelItem', code: 'Text_title', text: '$A:TITLE', textAlign: 'TopCenter' },
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem, type: 'LabelItem', code: 'Text_upper', text: '$A:TITLE_UPPER', textAlign: 'TopCenter', visualSlots: [] },
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem, type: 'LabelItem', code: 'Text_left', text: '$A:TITLE_LEFT', textAlign: 'TopCenter' },
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem, type: 'LabelItem', code: 'Text_middle', text: '$A:TITLE_MIDDLE', textAlign: 'TopCenter' },
        {
          ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.ListViewItem,
          type: 'ListViewItem', code: 'ListView_1', viewType: 0,
          imageColumnName: 'image', returnValueColumnName: 'return_value',
          columns: [
            { code: 'image', text: 'Obrázek', width: '' },
            { code: 'label', text: 'Název', width: '' },
            { code: 'return_value', text: 'Kód', width: '' },
            { code: 'badge_text', text: 'Badge', width: '' },
          ]
        },
      ],
      menu: {
        showSWKeyboard: false, rightMenuButtonCode: 'Button_Esc',
        menuItems: [
          { code: 'Button_OK', enabled: true, checked: true, text: 'OK', isSeparator: false, imageCode: null, displayOrder: 1, confirmCondition: null, confirmMessage: null },
          { code: 'Button_Esc', enabled: true, checked: true, text: 'Zpět', isSeparator: false, imageCode: null, displayOrder: 2, confirmCondition: null, confirmMessage: null },
          { code: 'Button_End', enabled: false, checked: false, text: 'Ukončit', isSeparator: false, imageCode: null, displayOrder: 3, confirmCondition: null, confirmMessage: null },
        ],
      },
    },
  },
  {
    name: 'Screen 200 — AutoStore port',
    description: 'Landscape + vizualizace portu',
    model: {
      procCode: 'dbo.%PROCCODE%', screenType: '200', extendedParameters: 1,
      uiItems: [
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem, type: 'LabelItem', code: 'Text_title', text: '$A:TITLE', textAlign: 'TopCenter' },
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem, type: 'LabelItem', code: 'Text_upper', text: '$A:TITLE_UPPER', textAlign: 'TopCenter', visualSlots: [
          { type: 'klt', image: 'klt_active', label: 'AS_P08_01', arrowTo: 1, quantity: '10 ks' },
          { type: 'bin', image: 'bin_h_1_in', label: 'BIN: AS_BIN_1/2', arrowTo: null, quantity: '' },
          { type: 'klt', image: 'klt_inactive', label: 'AS_P08_02', arrowTo: 1, quantity: '5' },
        ]},
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem, type: 'LabelItem', code: 'Text_left', text: '$A:TITLE_LEFT', textAlign: 'TopCenter' },
        { ...ITEM_DEFAULTS.base, ...ITEM_DEFAULTS.LabelItem, type: 'LabelItem', code: 'Text_middle', text: '$A:TITLE_MIDDLE', textAlign: 'TopCenter' },
      ],
      menu: {
        showSWKeyboard: false, rightMenuButtonCode: 'Button_Esc',
        menuItems: [
          { code: 'Button_OK', enabled: true, checked: true, text: '$M:BUTTON_OK', isSeparator: false, imageCode: null, displayOrder: 1, confirmCondition: null, confirmMessage: null },
          { code: 'Button_Esc', enabled: true, checked: true, text: '$M:BUTTON_ESC', isSeparator: false, imageCode: null, displayOrder: 2, confirmCondition: null, confirmMessage: null },
          { code: 'Button_End', enabled: false, checked: false, text: '$M:BUTTON_END', isSeparator: false, imageCode: null, displayOrder: 3, confirmCondition: null, confirmMessage: null },
        ],
      },
    },
  },
];

let userTemplates = [];

// Validuje pole šablon z JSON importu.
// Vrátí true pokud je vše ok, false pokud jakákoliv šablona nesplňuje podmínky.
function validateTemplateList(arr) {
  if (!Array.isArray(arr)) return false;
  return arr.every(t =>
    t && typeof t.name === 'string' && t.name.trim() !== '' &&
    t.model && Array.isArray(t.model.uiItems) &&
    t.model.menu && typeof t.model.menu === 'object' &&
    Array.isArray(t.model.menu.menuItems)
  );
}

// Flag: pokud true, applyTemplate() vytvoří novou obrazovku místo přepsání aktuální
let _addScreenPending = false;

// Načte šablonu — deep copy do APP.model, sync toolbaru, sync _itemCounter, překreslí canvas.
// Pokud je _addScreenPending=true, nejdříve přidá novou obrazovku (procCode/screenName prázdné).
function applyTemplate(template) {
  const isNewScreen = _addScreenPending;
  if (isNewScreen) {
    _addScreenPending = false;
    _flushEditorSnapshot();
    // Vytvoř novou prázdnou obrazovku a přepni na ni
    const blankScreen = JSON.parse(JSON.stringify(BUILTIN_TEMPLATES[0].model));
    blankScreen.procCode = null;
    blankScreen.screenName = null;
    APP.screens.push(blankScreen);
    APP.undoStacks.push([]);
    APP.redoStacks.push([]);
    if (Array.isArray(APP.editorSeqStacks))     APP.editorSeqStacks.push([]);
    if (Array.isArray(APP.editorRedoSeqStacks)) APP.editorRedoSeqStacks.push([]);
    const newIdx = APP.screens.length - 1;
    const positions = APP.diagram.positions;
    const maxX = Object.keys(positions).length
      ? Math.max(...Object.values(positions).map(p => p.x))
      : -60;
    positions[newIdx] = { x: maxX + 120, y: 60 };
    APP.currentScreenIdx = newIdx;
  }
  pushUndo();  // umožní Undo po načtení šablony
  const _prevModel = APP.model;
  const _tplModel = JSON.parse(JSON.stringify(template.model));
  delete _tplModel.uid; delete _tplModel.comments;   // uživatelská šablona nesmí přenést identitu/diskusi
  APP.model = reviewCarryProjectFields(isNewScreen ? null : _prevModel, _tplModel);
  APP.model.origin = 'template';
  reviewEnsureUids(APP.screens);
  document.getElementById('tb-proccode').value   = APP.model.procCode   || '';
  document.getElementById('tb-screenname').value = APP.model.screenName || '';
  document.getElementById('tb-screentype').value  = APP.model.screenType || '';
  // Sync _itemCounter na max číslo z existujících kódů (prevence kolizí)
  const allCodes = [
    ...APP.model.uiItems.map(i => i.code),
    ...APP.model.menu.menuItems.map(m => m.code),
  ];
  const nums = allCodes.map(c => parseInt((c.match(/\d+$/) || ['0'])[0]));
  _itemCounter = nums.length ? Math.max(...nums) : 0;
  renderCanvas(APP.model);
  APP.selectedCode = null;
  APP.selectedMenuCode = null;
  APP.selectedDynCol = null;
  showPropertyEmpty();
  closeModal('templates-modal');
  if (isNewScreen) {
    renderScreenList();
    showToast('Přidána nová obrazovka');
    renderDiagram();
    pushStructUndo();
  }
}
