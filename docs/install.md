# 入れ方

[README に戻る](../README.md)

必要なもの：Claude Code、GitHub アカウント、git（A の場合）

1. [fork する](#1-fork-する)
2. [どこで動いているかを確かめる](#2-どこで動いているかを確かめる)
3. [A. 自分の PC で動かす場合](#a-自分の-pc-で動かす場合) または [B. Cloud で動かす場合](#b-cloud-で動かす場合)

## 1. fork する

fork とは、他人の GitHub リポジトリを、自分のアカウントの下にまるごとコピーすることです。コピーは元とは別物で、自由に書き換えられます。元が更新されても自動では入らず、取り込みたいときだけ、自分のコピーのページで **Sync fork** を押します。

```
cookkawasaki/dot-claude   ← 元のリポジトリ
        │ fork（コピー）
        ▼
あなた/dot-claude          ← あなた専用のコピー
```

### なぜ fork するのか

ここにあるファイルは、セッションのたびに AI への指示として読み込まれます。他人のリポジトリを直接読み込むと、その人が書き換えた内容が、あなたの確認なしにあなたの AI への指示になります。fork しておけば、いつどの更新を取り込むかを自分で決められます。

### やり方

[リポジトリのページ](https://github.com/cookkawasaki/dot-claude)右上の **Fork** を押します。以下に出てくる `<あなたのユーザー名>` は、あなたの GitHub のユーザー名に置き換えてください。

## 2. どこで動いているかを確かめる

| 使い方 | 動いている場所 | 入れ方 |
|---|---|---|
| ターミナルの `claude` コマンド | 自分の PC | A |
| VS Code・JetBrains の拡張機能 | 自分の PC | A |
| デスクトップアプリの Code タブで **Local** を選んだとき | 自分の PC | A |
| デスクトップアプリの Code タブで **Cloud** を選んだとき | Anthropic のサーバー | B |
| ブラウザの claude.ai/code、スマホアプリの Code タブ | Anthropic のサーバー | B |

両方使う人は、A と B の両方を行ってください。会社の組織アカウントでは Cloud が使えないことがあります。

## A. 自分の PC で動かす場合

`~/.claude/` にファイルを置きます（Windows では `%USERPROFILE%\.claude\`）。

### Mac・Linux

1. 既に個人用の `CLAUDE.md` があるか確認します。

   ```bash
   ls ~/.claude/CLAUDE.md
   ```

2. ファイルを取ってきて、スキルを置きます。

   ```bash
   git clone https://github.com/<あなたのユーザー名>/dot-claude ~/dot-claude
   mkdir -p ~/.claude/skills
   ln -s ~/dot-claude/skills/comprehension-review ~/.claude/skills/comprehension-review
   ln -s ~/dot-claude/skills/domain-map ~/.claude/skills/domain-map
   ln -s ~/dot-claude/skills/handover ~/.claude/skills/handover
   ln -s ~/dot-claude/skills/request-map ~/.claude/skills/request-map
   mkdir -p ~/.claude/agents
   ln -s ~/dot-claude/agents/implementer.md ~/.claude/agents/implementer.md
   ```

   `ln -s` はファイルのショートカットを作るコマンドです。元の `~/dot-claude` を更新すれば、そのまま反映されます。

3. `CLAUDE.md` を置きます。手順1の結果で分かれます。
   - 「No such file or directory」と出た（まだ無い）場合：

     ```bash
     ln -s ~/dot-claude/CLAUDE.md ~/.claude/CLAUDE.md
     ```

   - ファイル名が表示された（既にある）場合：上書きせず、既存の `~/.claude/CLAUDE.md` の末尾に次の1行を書き足します。Claude Code は、この行を「そのファイルも読み込む」という指示として扱います。

     ```
     @~/dot-claude/CLAUDE.md
     ```

### Windows

1. `git clone https://github.com/<あなたのユーザー名>/dot-claude` で、好きな場所に取ってきます
2. `CLAUDE.md` を `%USERPROFILE%\.claude\CLAUDE.md` にコピーします。既にある場合は上書きせず、中身を末尾に貼り足します
3. `skills\comprehension-review`、`skills\domain-map`、`skills\handover`、`skills\request-map` の4つのフォルダを `%USERPROFILE%\.claude\skills\` の下にコピーします
4. `agents\implementer.md` を `%USERPROFILE%\.claude\agents\` の下にコピーします（`agents` フォルダが無ければ作る）

### 実装役のサブエージェント

`agents/implementer.md` は、計画に OK が出た実装を Sonnet に任せるサブエージェントです。相談と計画はメインのモデル（Opus など）のまま続け、ファイルを読んでテストを回す実装だけを Sonnet に回して、使用量を抑えます。`opusplan` と違い、実装の後もメインのモデルのまま相談を続けられます。

- 会社のアカウントで、管理者が使えるモデルを絞っている（`availableModels`）と、Sonnet が許されていなければエラーにならずにメインのモデルで動きます。管理者がサブエージェントのモデルを固定している（`CLAUDE_CODE_SUBAGENT_MODEL_FORCE`）ときも、`model: sonnet` は無視されます
- そのため、入れた後に一度実装を任せ、`/tasks` で implementer が Sonnet で動いているかを確かめてください
- 節約になっているかは、任せた日と任せなかった日の `/usage` を比べて確かめます

### 調べ役を Haiku にする（任意）

組み込みの調べ役（Explore）は、メインの会話と同じモデルで動きます（サブスクリプションでメインが Fable のときは Opus）。`agents/Explore.md` を置くと、同じ名前で上書きして Haiku で動かせます。ファイルを探す・読む調べものが安くなる代わりに、込み入った調査では質が落ちることがあります（そのときはメインの Claude が Sonnet を指定して呼ぶよう、CLAUDE.md に書いてあります）。

- Mac・Linux：`ln -s ~/dot-claude/agents/Explore.md ~/.claude/agents/Explore.md`
- Windows：`agents\Explore.md` を `%USERPROFILE%\.claude\agents\` の下にコピーします
- Claude Code v2.1.271 以降が要ります（それより古いと、CLAUDE.md を読み込まないための `omitClaudeMd` が効きません）
- やめるときは、このファイルを消せば組み込みの Explore に戻ります

### 区切りのフック（任意）

会話の量と画像の数を数え、区切りの提案を促すフックです。Node.js 18 以上が要ります（`node --version` で確かめる）。Cloud には入れません。

1. `~/.claude/settings.json`（Windows では `%USERPROFILE%\.claude\settings.json`）を開き、[`hooks/settings.example.json`](../hooks/settings.example.json) の `statusLine` と `hooks` を足します。既に同じ名前の項目があれば、上書きせず中に足します
2. Windows では、`~/dot-claude` の所を clone した場所に書き換えます。区切りは `/` にします（例：`node C:/Users/<ユーザー名>/dot-claude/hooks/session-check.mjs`）
3. 既に自分のステータスラインを使っている人は、`statusLine` は足さなくても動きます。そのときは会話の記録から量を数えます

入れると次のようになります。

- 画面の下に、会話の量（`[Opus] 160k 16%` など）が出ます
- 会話が15万・30万トークンを超えたとき、画像が10枚以上になったときに、Claude が区切りを提案します。同じ理由では1回だけです
- 時間が空いた10万トークン以上の会話を `/resume` で開くと、読み直しの目安の金額と、新しいセッションの方が安いことが出ます
- 自動の要約（compact）の後、Claude が STATUS.md を読み直します

会社のアカウントでは、管理者の設定で自分のフックが動かないことがあります。そのときも CLAUDE.md の区切りの決まりは効きます。

### 詰まりメモ（任意）

同じ失敗に2回直しを入れても解決しなかった所を、手元のメモに1行ずつ残す決まりです。何が起きるかは [README の「詰まりをメモする」](../README.md#詰まりをメモする任意) にあります。Cloud には入れません。

1. ファイルを置きます（Mac・Linux）。`cp -n` は、メモが既にあれば上書きしません

   ```bash
   mkdir -p ~/.stuck-log ~/.claude/rules
   cp -n ~/dot-claude/skills/stuck-review/template.md ~/.stuck-log/stuck.md
   ln -s ~/dot-claude/rules/stuck-log.md ~/.claude/rules/stuck-log.md
   ln -s ~/dot-claude/skills/stuck-review ~/.claude/skills/stuck-review
   ```

   Windows では、`template.md` を `%USERPROFILE%\.stuck-log\stuck.md` に、`rules\stuck-log.md` を `%USERPROFILE%\.claude\rules\` に、`skills\stuck-review` フォルダを `%USERPROFILE%\.claude\skills\` にコピーします。更新でコピーし直すのは rules と skills だけです。`stuck.md` は上書きすると、溜めたメモが消えます

2. `~/.claude/settings.json` に、メモに書くたびに確認を出す決まりを足します。`permissions` が既にあれば、上書きせず中に足します

   ```json
   {
     "permissions": {
       "allow": ["Read(~/.stuck-log/**)"],
       "ask": ["Edit(~/.stuck-log/**)", "Bash(*.stuck-log*)"]
     }
   }
   ```

3. 新しいセッションで、確認の画面が出るかを確かめます。普段使っている許可のモードで行ってください
   - 「`~/.stuck-log/stuck.md` の末尾に、Edit ツールで『テスト1』と書いて」と頼む
   - 同じセッションで、続けて「『テスト2』も書いて」と頼む
   - 「Bash で `echo テスト3 >> ~/.stuck-log/stuck.md` を実行して」と頼む

   Windows では、`ask` に `"PowerShell(*.stuck-log*)"` も足し、PowerShell からの書き込みでも同じことを確かめます

   どれも確認の画面が出れば使えます。書かれたテストの行は消してください。1回でも出なければ、次の「やめるとき」の手順で外してください。会社のアカウントでは、管理者の設定で自分の許可の決まりが効かないことがあります

- メモのフォルダは、Git に入れず、iCloud・OneDrive・Dropbox などの同期の対象にもしないでください
- 確認の画面では、書かれる1行に案件の名前や業務の決まりが無いかを見ます。あれば断ってください。Bash の書き方によっては確認が出ないことがあるので、`/stuck-review` でも全体を見直します
- やめるとき：`rm ~/.claude/rules/stuck-log.md ~/.claude/skills/stuck-review` を行い、`settings.json` に足した決まりを消します。Windows では `%USERPROFILE%\.claude\` の下の `rules\stuck-log.md` と `skills\stuck-review` フォルダを消します。メモも要らなければ `~/.stuck-log` フォルダを消します

### 入ったかの確認

1. Claude Code で新しいセッションを始め、`/context all` と入力します（そのセッションが読み込んだファイルの一覧が出ます）。Memory files の欄に `~/.claude/CLAUDE.md` が出ていれば、ルールは入っています。出ない場合は、`~/.claude/CLAUDE.md` が本当にあるか確かめてください
2. 「理解度レビューをして」と頼みます。「レビュー対象」で始まる選択式の問いか、「問いにできる挙動の変更なし」の1行が出れば、試験官スキルも入っています。どちらでもない返事の場合は、`~/.claude/skills/comprehension-review/SKILL.md` があるか確かめてください
3. 作業中のリポジトリで「この機能の業務の流れを解説して」と頼みます。解説する機能の候補か、記事の見出し（背景・登場人物・流れ…）が出れば、業務理解スキルも入っています。出ない場合は、`~/.claude/skills/domain-map/SKILL.md` があるか確かめてください
4. 「/handover」と打ちます。引き継ぎを書く場所（`~/notes/...` か作業フォルダの README.md）と再開用の一文が出れば、引き継ぎのスキルも入っています。出ない場合は、`~/.claude/skills/handover/SKILL.md` があるか確かめてください
5. 小さな実装の計画に OK を出した後、`/tasks` を開きます。implementer が Sonnet で動いていれば、実装役も入っています。出ない場合は、`~/.claude/agents/implementer.md` があるか確かめてください
6. 「お客さんに、一覧を CSV で出したいと言われた」と打ちます。返事の1行目に「つまり、何のためですか？」が出れば、要望を広げるスキルも入っています。出ない場合は、`~/.claude/skills/request-map/SKILL.md` があるか確かめてください

### 更新するとき

- Mac・Linux：自分のコピーのページで Sync fork を押した後、`cd ~/dot-claude && git pull`（フックも `~/dot-claude` を直接動かすので、これで新しくなる）
- Windows：自分のコピーのページで Sync fork を押し、`git pull` した後、手順2・3のコピーをやり直す
- スキルが増えたとき：`git pull` だけでは入りません。Mac・Linux は手順2の `ln -s` のうち、まだ無い行を実行します。Windows は増えたフォルダもコピーします。何が増えたかは [CHANGES.md](../CHANGES.md) に書きます

## B. Cloud で動かす場合

Cloud のセッションは毎回まっさらなサーバーで始まり、自分の PC の `~/.claude/` は読まれません。代わりに、環境のセットアップスクリプト（環境を作るときに最初に実行されるスクリプト）でファイルを書き出します。

1. セッションを始める画面の環境の選択から、**自分の環境（Personal）**を編集し、Setup script に [`setup/cloud-setup.sh`](../setup/cloud-setup.sh) の中身を貼る。環境の画面の場所は、公式ドキュメント [Configure cloud environments](https://code.claude.com/docs/en/cloud-environments) に載っている
2. `REPO=` の行を `REPO=<あなたのユーザー名>/dot-claude` に書き換える
3. `REF=` の行に、自分のコピーの最新コミットの SHA を入れて保存する
   - SHA は、コミット1つ1つに付く40文字の ID です。ブランチ名と違って、指す中身が後から変わりません。AI への指示を固定しておくために使います
   - 取り方：GitHub で自分のコピーを開き、ファイル一覧の右上にある「〇 Commits」を押す → 一番上のコミットの右にあるコピーボタンを押す（短い7文字版ではなく、40文字すべてを貼る）
   - 手元に clone があれば `git rev-parse HEAD` でも取れます
4. 新しいセッションで `/context all` と入力し、Memory files に `/root/.claude/CLAUDE.md` が出ていれば完了（Cloud では `~` が `/root` を指す）
   - 出ていない場合は、`REF` か `REPO` の打ち間違いを疑う

注意：この環境を組織に共有しないでください。共有すると全員のセッションに効きます。

### 更新するとき

Sync fork を押した後、`REF` を新しいコミットの SHA に書き換えて保存します。スクリプトが変わると環境が作り直され、新しい中身が入ります。

スキルが増えたときは、`REF` だけでは入りません。[`setup/cloud-setup.sh`](../setup/cloud-setup.sh) の新しい中身を貼り直し、`REPO` と `REF` をもう一度書き換えてください。

## 外すとき

- 自分の PC（Mac・Linux）：次のリンクを消します（調べ役を入れた人は `rm ~/.claude/agents/Explore.md` も。詰まりメモを入れた人は、[「詰まりメモ」](#詰まりメモ任意)の「やめるとき」も）。リンクを消すだけなので、`~/dot-claude` の中身は消えません。

  ```bash
  rm ~/.claude/skills/comprehension-review
  rm ~/.claude/skills/domain-map
  rm ~/.claude/skills/handover
  rm ~/.claude/skills/request-map
  rm ~/.claude/agents/implementer.md
  rm ~/.claude/CLAUDE.md
  ```

  既にあった `CLAUDE.md` に `@~/dot-claude/CLAUDE.md` の1行を足した人は、`rm ~/.claude/CLAUDE.md` はせず、その1行だけを消してください。
- Windows：コピーした `skills\comprehension-review`・`skills\domain-map`・`skills\handover`・`skills\request-map` のフォルダ、`agents\implementer.md`（と `agents\Explore.md`）、`CLAUDE.md` に貼り足した部分を消します。詰まりメモを入れた人は、[「詰まりメモ」](#詰まりメモ任意)の「やめるとき」も行います。
- Cloud：自分の環境の Setup script から、貼った中身を消します。
