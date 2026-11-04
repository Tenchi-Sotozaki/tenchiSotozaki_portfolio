---
description: 作品のリンク（YouTube / Vimeo / Instagram）をポートフォリオに追加して、コミット・プッシュまで行う
argument-hint: <作品URL> [ライブ] [クレジット]
allowed-tools: Bash(git pull:*), Bash(git status:*), Bash(git diff:*), Bash(git add:*), Bash(git commit:*), Bash(git push:*), Bash(node scripts/add-work.mjs:*), Bash(npm install:*), Bash(npm run build:*), Read
---

外崎さんから作品のリンクが届きました。ポートフォリオに1件追加して、GitHub にプッシュするところまで**確認なしで**進めてください。

入力: $ARGUMENTS

## 入力の読み方
- 最初の URL が作品のリンク。
- 「ライブ」「live」「Live」があればカテゴリは `Live`、なければ `Movie`。
- それ以外に文章があれば、それがクレジット（例: `Director & Editor: Tenchi Sotozaki / Camera: Einosuke`）。無ければ既定の `Director & Editor: Tenchi Sotozaki`。
- 「タイトル: 〜」と書かれていたら、それを表示タイトルに使う（`--title`）。

## 手順
1. `git pull --rebase --autostash` で最新にする。
2. 追加スクリプトを実行する（引数はシェル用に必ずクォートする）:
   `node scripts/add-work.mjs "<URL>" --category <Movie|Live> [--credit "<クレジット>"] [--title "<タイトル>"]`
   最後の行に JSON が出る。
   - `ok: true` → 次へ。`warnings` があれば最後の報告で一言伝える。
   - `needs` に `title` / `image` がある（終了コード2）→ **ここだけは外崎さんに聞く**。タイトルなら一言で、画像ならサムネイル画像のファイルを `public/works/` に置いてもらい、`--title` / `--image "/works/<ファイル名>"` を付けて再実行。
   - `duplicate: true`（終了コード3）→ 何も変更せず「すでに載っています」と伝えて終了。
   - それ以外のエラー → 内容をそのまま伝えて終了。
3. 取れたタイトルが不自然（「Official」「MV」などの飾りが残る、キャプションの途中で切れている等）なら、`src/views/MainView.vue` の追加された1件の `title` だけ、既存作品の「アーティスト - 曲名」表記に合わせて直す。それ以外の行は触らない。
4. `node_modules` が無ければ `npm install`。そのあと `npm run build` が通ることを確認する。失敗したら追加した変更が原因かを見て直す。直せなければプッシュせずに止めて報告する。
5. 追加したファイルだけをコミットする（`git add -A` は使わない）:
   - `git add src/views/MainView.vue`（Instagram で画像を保存したときは `public/works/` のそのファイルも）
   - `git commit -m "作品追加: <タイトル>"`
6. `git push`。失敗したらエラー内容と、考えられる原因（GitHub のログイン切れなど）を伝える。

## 最後の報告（短く）
- 追加した作品のタイトル・カテゴリ・クレジット
- プッシュしたこと（コミットの短いハッシュ）
- warnings があればその内容
