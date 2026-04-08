const vscode = require('vscode');

let blockDecoration;
let inlineDecoration;

function getDecorationTypes(config) {
  if (blockDecoration) blockDecoration.dispose();
  if (inlineDecoration) inlineDecoration.dispose();

  blockDecoration = vscode.window.createTextEditorDecorationType({
    backgroundColor: config.get('blockBackground', '#215404'),
    isWholeLine: true
  });

  inlineDecoration = vscode.window.createTextEditorDecorationType({
    backgroundColor: config.get('inlineBackground', '#1a3a1a'),
    border: config.get('inlineBorder', '1px solid #4caf50'),
    borderRadius: config.get('inlineBorderRadius', '3px')
  });
}

function updateDecorations(editor) {
  if (!editor) return;

  const ext = editor.document.fileName;
  if (!ext.endsWith('.jsp') && !ext.endsWith('.jspf') && !ext.endsWith('.tag')) return;

  const text = editor.document.getText();
  const lines = text.split('\n');

  const blockRanges = [];
  const inlineRanges = [];

  let inBlock = false;
  let blockStartLine = -1;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // 한 줄 안에 열고 닫히는 경우: <%=...%> <%...%>
    // 단, 한 줄에 <% 와 %> 가 모두 있을 때
    const inlineMatches = [...line.matchAll(/<%[\s\S]*?%>/g)];

    if (!inBlock && inlineMatches.length > 0) {
      // 한 줄에 시작과 끝이 모두 있음
      for (const match of inlineMatches) {
        const startChar = match.index;
        const endChar = match.index + match[0].length;
        const range = new vscode.Range(i, startChar, i, endChar);
        inlineRanges.push(range);
      }
      continue;
    }

    // 멀티라인 블록 처리
    if (!inBlock) {
      const openIdx = line.indexOf('<%');
      if (openIdx !== -1) {
        // 같은 줄에 닫힘 없음
        const closeIdx = line.indexOf('%>', openIdx + 2);
        if (closeIdx === -1) {
          inBlock = true;
          blockStartLine = i;
        }
      }
    } else {
      const closeIdx = line.indexOf('%>');
      if (closeIdx !== -1) {
        // 블록 끝
        for (let b = blockStartLine; b <= i; b++) {
          blockRanges.push(new vscode.Range(b, 0, b, lines[b].length));
        }
        inBlock = false;
        blockStartLine = -1;
      }
    }
  }

  editor.setDecorations(blockDecoration, blockRanges);
  editor.setDecorations(inlineDecoration, inlineRanges);
}

function activate(context) {
  const config = vscode.workspace.getConfiguration('jspHighlighter');
  getDecorationTypes(config);

  // 현재 열린 에디터 즉시 적용
  if (vscode.window.activeTextEditor) {
    updateDecorations(vscode.window.activeTextEditor);
  }

  // 에디터 전환시
  context.subscriptions.push(
    vscode.window.onDidChangeActiveTextEditor(editor => {
      updateDecorations(editor);
    })
  );

  // 파일 수정시
  context.subscriptions.push(
    vscode.workspace.onDidChangeTextDocument(event => {
      const editor = vscode.window.activeTextEditor;
      if (editor && event.document === editor.document) {
        updateDecorations(editor);
      }
    })
  );

  // 설정 변경시
  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration(e => {
      if (e.affectsConfiguration('jspHighlighter')) {
        const newConfig = vscode.workspace.getConfiguration('jspHighlighter');
        getDecorationTypes(newConfig);
        if (vscode.window.activeTextEditor) {
          updateDecorations(vscode.window.activeTextEditor);
        }
      }
    })
  );
}

function deactivate() {
  if (blockDecoration) blockDecoration.dispose();
  if (inlineDecoration) inlineDecoration.dispose();
}

module.exports = { activate, deactivate };
