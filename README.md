# JSP Block Highlighter

JSP 파일에서 `<% %>` Java 코드 블록을 배경색으로 하이라이팅합니다.

## 동작 방식

- `<%` ~ `%>` 여러 줄 블록 → 줄 전체 배경색
- `<%=value%>` 인라인 → 해당 부분만 배경색 + 테두리

## 색상 커스텀 (settings.json)
### ctrl + shift + p  >  open user setting > 맨밑에 추가하기
```json
"jspHighlighter.blockBackground": "#043449",
"jspHighlighter.inlineBackground": "#043449",
"jspHighlighter.inlineBorder": "1px solid #043449",
"jspHighlighter.inlineBorderRadius": "3px"
```

## VSIX로 빌드하는 방법

1. Node.js 설치
2. `npm install -g @vscode/vsce` 실행

### (선택사항) node 버전관리자로 설치해도 가능
- 설치 cmd 관리자 `winget install Volta.Volta`
- node 설치 `volta install node@24.14.1`

3. 이 폴더에서 `vsce package` 실행
4. `.vsix` 파일 생성됨
5. VSCode에서 `Ctrl+Shift+P` → `Install from VSIX...` 로 설치 or  extention 탭에서 … 누르고 `Install from VSIX` 설치


