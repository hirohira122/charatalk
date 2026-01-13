// app.js

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("maker");
  if (form) initCreator(form);

  const profileRoot = document.getElementById("profile");
  if (profileRoot) initProfile(profileRoot);

  const chatRoot = document.getElementById("chat");
  if (chatRoot) initChat(chatRoot);
});

const STORAGE_KEY = "currentChara";

// ▼ キャラ作成画面 -----------------------------------------
function initCreator(form) {
  const preview = {
    base:  document.getElementById("base"),
    hair:  document.getElementById("hair"),
    eyes:  document.getElementById("eyes"),
    mouth: document.getElementById("mouth"),
  };

  const eyesSel  = document.getElementById("eyesSel");
  const mouthSel = document.getElementById("mouthSel");
  const hairSel  = document.getElementById("hairSel");

  const partsArea = document.getElementById("partsArea");
  const dogBaseTitle = document.getElementById("dogBaseTitle");
  const dogBaseSel   = document.getElementById("dogBaseSel");

  // 1〜4を配列で管理
  const PARTS = {
    eyes:  ["eyes_01.png","eyes_02.png","eyes_03.png","eyes_04.png"],
    mouth: ["mouth_01.png","mouth_02.png","mouth_03.png","mouth_04.png"],
    hair:  ["hair_01.png","hair_02.png","hair_03.png","hair_04.png"],
  };

  // typeごとの許可index（boy=1-2, girl=3-4）
  const ALLOW = {
    boy:  [0, 1],
    girl: [2, 3],
  };

  function fillSelect(selectEl, files) {
    selectEl.innerHTML = "";
    files.forEach((f) => {
      const opt = document.createElement("option");
      opt.value = f;
      opt.textContent = f.replace(".png", "");
      selectEl.appendChild(opt);
    });
  }

  function updateOptionsByType(type) {
    if (type === "dog") {
      // dog: パーツ選択不可
      if (partsArea) partsArea.style.display = "none";
      if (dogBaseTitle) dogBaseTitle.style.display = "";
      if (dogBaseSel) dogBaseSel.style.display = "";

      // 髪目口は非表示にするだけでなく、プレビューも消す
      preview.hair.style.display = "none";
      preview.eyes.style.display = "none";
      preview.mouth.style.display = "none";

      // 犬ベースは選択式
      const dogBase = (dogBaseSel && dogBaseSel.value) ? dogBaseSel.value : "base_dog_01.png";
      preview.base.src = `assets/${dogBase}`;
      return;
    }

    // boy/girl: パーツ表示ON、犬ベース選択OFF
    if (partsArea) partsArea.style.display = "";
    if (dogBaseTitle) dogBaseTitle.style.display = "none";
    if (dogBaseSel) dogBaseSel.style.display = "none";

    preview.hair.style.display = "";
    preview.eyes.style.display = "";
    preview.mouth.style.display = "";

    const idxs = ALLOW[type] || ALLOW.boy;

    fillSelect(eyesSel,  idxs.map(i => PARTS.eyes[i]));
    fillSelect(mouthSel, idxs.map(i => PARTS.mouth[i]));
    fillSelect(hairSel,  idxs.map(i => PARTS.hair[i]));
  }

  let lastType = null;

  function updatePreview() {
    const type = form.type.value;

// ✅ タイプが変わったときだけ、選択肢を作り直す
  if (type !== lastType) {
    updateOptionsByType(type);
    lastType = type;
  }

  if (type === "dog") {
    const dogBase = dogBaseSel ? dogBaseSel.value : "base_dog_01.png";
    preview.base.src = `assets/${dogBase}`;
    return;
  }

  // boy/girl
  const eyes  = form.eyes.value;
  const mouth = form.mouth.value;
  const hair  = form.hair.value;

  preview.base.src  = `assets/base_${type}.png`;
  preview.eyes.src  = `assets/eyes/${eyes}`;
  preview.mouth.src = `assets/mouth/${mouth}`;
  preview.hair.src  = `assets/hair/${hair}`;
  }

  // イベント
  form.addEventListener("change", updatePreview);
  form.addEventListener("input", updatePreview);
  if (dogBaseSel) dogBaseSel.addEventListener("change", updatePreview);

  // 初期化
  updatePreview();

  // 保存
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const type = form.type.value;

    const data = {
      type,
      personality: form.personality.value,
      name: form.name.value,
    };

    if (type === "dog") {
      data.dogBase = dogBaseSel ? dogBaseSel.value : "base_dog_01.png";
      // dogは髪目口を持たない
      data.eyes = null;
      data.mouth = null;
      data.hair = null;
    } else {
      data.eyes  = form.eyes.value;
      data.mouth = form.mouth.value;
      data.hair  = form.hair.value;
      data.dogBase = null;
    }

    localStorage.setItem("currentChara", JSON.stringify(data));
    alert("キャラを保存しました！");
    location.href = "profile.html";
  });
}

// ▼ プロフィール画面 ----------------------------------------
function initProfile(root) {
  const dataStr = localStorage.getItem(STORAGE_KEY);
  if (!dataStr) {
    root.innerHTML = `
      <p>まだキャラが作成されていません。</p>
      <p><a href="creator.html" class="btn">キャラを作成する</a></p>
    `;
    return;
  }

  const chara = JSON.parse(dataStr);

  const preview = {
    base:  document.getElementById("p-base"),
    hair:  document.getElementById("p-hair"),
    eyes:  document.getElementById("p-eyes"),
    mouth: document.getElementById("p-mouth"),
  };

if (chara.type === "dog") {
  preview.base.src = `assets/${chara.dogBase || "base_dog_01.png"}`;
  preview.hair.style.display = "none";
  preview.eyes.style.display = "none";
  preview.mouth.style.display = "none";
} else {
  preview.base.src  = `assets/base_${chara.type}.png`;
  preview.eyes.src  = `assets/eyes/${chara.eyes}`;
  preview.mouth.src = `assets/mouth/${chara.mouth}`;
  preview.hair.src  = `assets/hair/${chara.hair}`;

  preview.hair.style.display = "";
  preview.eyes.style.display = "";
  preview.mouth.style.display = "";
}

  const typeNames = { boy: "男の子", girl: "女の子", dog: "犬キャラ" };
  const personalityNames = { cute: "かわいい", genki: "元気", calm: "おだやか" };

  const name = chara.name && chara.name.trim() ? chara.name : "ななし";
  document.getElementById("p-name").textContent = name;
  document.getElementById("p-type").textContent = typeNames[chara.type] || "-";
  document.getElementById("p-personality").textContent =
    personalityNames[chara.personality] || "-";

  // ✅ 削除ボタンは profile 初期化の中で登録（安全）
  const deleteBtn = document.getElementById("deleteBtn");
  if (deleteBtn) {
    deleteBtn.addEventListener("click", () => {
      const ok = confirm("このキャラを本当に削除しますか？");
      if (!ok) return;

      localStorage.removeItem(STORAGE_KEY);
      alert("キャラを削除しました");
      location.href = "creator.html";
    });
  }
}

// ▼ 会話画面 -----------------------------------------------
function initChat(root) {
  const dataStr = localStorage.getItem(STORAGE_KEY);
  if (!dataStr) {
    root.innerHTML = `
      <p>まだキャラが作成されていません。</p>
      <p><a href="creator.html" class="btn">キャラを作成する</a></p>
    `;
    return;
  }

  const chara = JSON.parse(dataStr);

  const preview = {
    base:  document.getElementById("c-base"),
    hair:  document.getElementById("c-hair"),
    eyes:  document.getElementById("c-eyes"),
    mouth: document.getElementById("c-mouth"),
  };

if (chara.type === "dog") {
  preview.base.src = `assets/${chara.dogBase || "base_dog_01.png"}`;
  preview.hair.style.display = "none";
  preview.eyes.style.display = "none";
  preview.mouth.style.display = "none";
} else {
  preview.base.src  = `assets/base_${chara.type}.png`;
  preview.eyes.src  = `assets/eyes/${chara.eyes}`;
  preview.mouth.src = `assets/mouth/${chara.mouth}`;
  preview.hair.src  = `assets/hair/${chara.hair}`;

  preview.hair.style.display = "";
  preview.eyes.style.display = "";
  preview.mouth.style.display = "";
}

  const personalityNames = { cute: "かわいい", genki: "元気", calm: "おだやか" };
  const name = chara.name && chara.name.trim() ? chara.name : "ななし";

  document.getElementById("c-name").textContent = name;
  document.getElementById("c-personality").textContent =
    personalityNames[chara.personality] || "-";

  const log   = document.getElementById("chatLog");
  const form  = document.getElementById("chatForm");
  const input = document.getElementById("msg");

  const firstMessage = {
    genki: `${name}だよ！今日はなに話す？`,
    calm: `${name}だよ。ゆっくり話そうか。`,
    cute: `${name}だよ♪ 会いにきてくれてうれしいな。`};

  pushMessage(
    log,
    "chara",
    firstMessage[chara.personality] || `${name}だよ。`
  );

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;

    pushMessage(log, "me", text);

    const replyText = getReply(text, chara);
    setTimeout(() => pushMessage(log, "chara", replyText), 300);

    input.value = "";
    input.focus();
  });
}

// ▼ 共通：ログにメッセージを追加 -----------------------------
function pushMessage(log, who, text) {
  const li = document.createElement("li");
  li.className = who;

  const span = document.createElement("span");
  span.textContent = text;

  li.appendChild(span);
  log.appendChild(li);
  log.scrollTop = log.scrollHeight;
}


// ▼ 返答ロジック（挨拶・悩み・学校・仕事いろいろ版） ----------
function getReply(text, chara) {
  const t = text;
  const p = chara.personality || "cute";   // cute / genki / calm
  const name = chara.name && chara.name.trim() ? chara.name : "ななし";

  // おはよう
  if (t.includes("おは")) {
    if (p === "genki") return "おはよー！！今日も全力でいこ！☀";
    if (p === "calm")  return "おはよう。今日はのんびりいこっか。";
    return "おはよっ♪ 今日もいっしょに話そ～。";
  }

  // こんばんは
  if (t.includes("こんばんは")) {
    if (p === "genki") return "こんばんはー！夜もテンション高めでいこ！";
    if (p === "calm")  return "こんばんは。今日もおつかれさま。";
    return "こんばんは〜、会いにきてくれてうれしいな♪";
  }

  // おやすみ／寝る
  if (t.includes("おやすみ") || t.includes("寝る") || t.includes("ねる")) {
    if (p === "genki") return "おやすみ！いい夢見ろよー！✨";
    if (p === "calm")  return "おやすみ。無理せずゆっくり休んでね。";
    return "おやすみ…また明日もおしゃべりしよ？";
  }

  // こんにちは系（こん・やあ・よっ）
  if (t.includes("こんにちは") || t.includes("こん") || t.includes("やあ") || t.includes("よっ")|| t.includes("どうも")) {
    if (p === "genki") return "やっほー！呼んだ？";
    if (p === "calm")  return "こんにちは。今日はどんな日だった？";
    return "こんにちは～♪";
  }

  // ありがとう
  if (t.includes("ありがとう") || t.toLowerCase().includes("thx") || t.toLowerCase().includes("thanks")) {
    if (p === "genki") return "どういたしまして！もっと頼って〜！";
    if (p === "calm")  return "こちらこそ、そう言ってくれて嬉しいよ。";
    return "えへへ、ありがとうって言われると照れる…♪";
  }

  // ごめん
  if (t.includes("ごめん") || t.includes("ごめんなさい") || t.includes("すまん")) {
    if (p === "genki") return "そんなに気にしてないよ！もう大丈夫～。";
    if (p === "calm")  return "ちゃんと言ってくれたから、それで十分だよ。";
    return "気にしなくていいよ。わたしは全然平気だから♪";
  }


  // 疲れた
  if (t.includes("つかれ") || t.includes("疲")) {
    if (p === "genki") return "おつかれ！よくがんばった！！🔥";
    if (p === "calm")  return "おつかれさま。少し休憩しよ？";
    return "がんばりすぎてない？ぎゅーってしてあげたい…。";
  }

  // 眠い
  if (t.includes("ねむ") || t.includes("眠")) {
    if (p === "genki") return "眠いときはちゃんと寝よ！続きはまたあとで！";
    if (p === "calm")  return "眠いときは素直に休もう。無理しなくていいよ。";
    return "おめめとろとろだね…おやすみ前に、もう一言だけ？";
  }

  // つらい／しんどい／悩み
  if (t.includes("つら") || t.includes("しんど") || t.includes("悩") || t.includes("不安")) {
    if (p === "genki") return "それはしんどいね…。よかったら、ここで吐き出して？";
    if (p === "calm")  return "話してくれてありがとう。全部じゃなくていいから、少しずつ聞かせて。";
    return "無理して元気にしなくていいよ。ここでは素直でいていいからね。";
  }

  // さみしい
  if (t.includes("さみ") || t.includes("寂")) {
    if (p === "genki") return "さみしいときは、俺が相手するから！";
    if (p === "calm")  return "ここにいるよ。いつでも話しかけて。";
    return "さみしくなったら、いっぱいおしゃべりしよ。ずっといるから。";
  }


  if (t.includes("好き") || t.includes("すき") || t.includes("愛して")) {
    if (p === "genki") return "えっ！？好きって…そういう意味！？😳";
    if (p === "calm")  return "…そんなふうに言ってくれて、すごく嬉しい。";
    return "わ、わたしも…キミのこと、かなり好きかも…///";
  }

  if (t.includes("会いたい") || t.includes("会いに") || t.includes("あいた")) {
    if (p === "genki") return "会いたいって言われるの、ちょっと照れるな〜。";
    if (p === "calm")  return "その一言だけで、今日が少しあったかくなるね。";
    return "わたしも会いたいよ…。いつでもここに来て。";
  }


  // 学校 / 授業
  if (t.includes("学校") || t.includes("授業") || t.includes("クラス")) {
    if (p === "genki") return "学校おつ！今日なにか面白いことあった？";
    if (p === "calm")  return "学校って、それなりに大変だよね…。よく頑張ってるよ。";
    return "学校の話もっと聞きたいな～。クラスメイトとか先生とか。";
  }

  // 行きたくない
  if (t.includes("行きたくない") || t.includes("学校行きたくない")) {
    if (p === "genki") return "サボりたい気持ちはめちゃわかる…でも、無理しない範囲でね。";
    if (p === "calm")  return "行ける日だけ行けばいいよ。自分のペースも大事。";
    return "行きたくない日は、心が『休みたい』って言ってるのかもね。";
  }

  // 宿題・課題・勉強
  if (t.includes("宿題") || t.includes("課題") || t.includes("勉強") || t.includes("テスト")) {
    if (p === "genki") return "課題やってるの！？終わったら全力でほめてあげる！";
    if (p === "calm")  return "コツコツやってるの、ちゃんとえらいよ。休憩も忘れずにね。";
    return "勉強えらい～。少しだけ進んだだけでも十分だよ。";
  }


  if (t.includes("仕事") || t.includes("しごと") || t.includes("バイト")) {
    if (t.includes("行きたくない") || t.includes("やめたい")) {
      if (p === "genki") return "やめたくなるくらい頑張ってるってことだよね…話聞くよ！";
      if (p === "calm")  return "しんどいなら、誰かに相談するのも大事だよ。ひとりで抱えないでね。";
      return "つらい職場はほんと無理しないで…。キミのほうが大事だから。";
    }

    if (p === "genki") return "お仕事おつ！ちゃんとごはん食べてる？";
    if (p === "calm")  return "仕事って、体も心もつかうからね…。ほんとおつかれさま。";
    return "お仕事がんばっててえらいよ…。ちゃんと自分もいたわってね。";
  }

  // 残業
  if (t.includes("残業") || t.includes("サービス残業")) {
    if (p === "genki") return "残業！？それはがんばりすぎじゃない！？";
    if (p === "calm")  return "長時間はほんとつらいよね…。ちゃんと休める日ある？";
    return "えらいけど、ムリはしないでね。キミが心配になるから…。";
  }

  // 暇
  if (t.includes("暇") || t.includes("ひま")) {
    if (p === "genki") return "じゃあ一緒に遊ぼー！！なんの話する？";
    if (p === "calm")  return "のんびりおしゃべりタイムにしよっか。";
    return "えへへ、じゃあいっぱいおしゃべりしよ〜！";
  }

  // お腹すいた
  if (t.includes("おなか") || t.includes("腹減") || t.includes("腹へ") || t.includes("お腹すいた")) {
    if (p === "genki") return "なに食べる？おいしいものの話すると元気出るよね！";
    if (p === "calm")  return "あったかいものをゆっくり食べよ。体も心も楽になるよ。";
    return "ごはん食べたら、またゆっくり話そ〜♪";
  }

  // ゲーム
  if (t.includes("ゲーム") || t.toLowerCase().includes("game")) {
    if (p === "genki") return "ゲームの話なら無限にできる！！今ハマってるのなに？";
    if (p === "calm")  return "ゲームって、いい気分転換になるよね。";
    return "推しゲーム教えて？気になる～。";
  }

  // 質問っぽい（？がついてる）
  if (t.includes("？") || t.includes("?")) {
    if (p === "genki") return "いい質問だね！…って、真面目に答えたほうがいい？";
    if (p === "calm")  return "うーん、キミはどう思う？一緒に考えてみよ。";
    return "むずかしいけど、キミの考えも聞きながら考えたいな。";
  }

  if (p === "genki") {
    const list = [
      "いいねそれ！",
      "もっと話そー！",
      "その話くわしく！！",
      `${name}はキミと話せてうれしいよ！`
    ];
    return list[Math.floor(Math.random() * list.length)];
  }

  if (p === "calm") {
    const list = [
      "うんうん、なるほどね。",
      "そういう考え方、けっこう好きだよ。",
      "無理しすぎないでね？",
      `ゆっくりでいいよ、${name}はここにいるから。`
    ];
    return list[Math.floor(Math.random() * list.length)];
  }

  // cute（デフォルト）
  const list = [
    "えへへ♪",
    "もっとお話しよ～！",
    "それ、ちょっと気になるかも。",
    `${name}はキミとしゃべるの好きだよ。`
  ];
  return list[Math.floor(Math.random() * list.length)];
}
