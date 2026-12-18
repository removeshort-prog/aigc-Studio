function renderCustom() {
  const grid = qs("#customGrid");
  const custom = data.custom;
  if (!grid || !custom) return;

  grid.replaceChildren();

  const notice = qs("#customNotice");
  const noticePause = qs("#customNoticePause");
  if (notice && noticePause) {
    noticePause.onclick = () => {
      const paused = notice.classList.toggle("is-paused");
      noticePause.setAttribute("aria-pressed", String(paused));
      noticePause.setAttribute("aria-label", paused ? "继续滚动" : "暂停滚动");
      noticePause.title = paused ? "继续滚动" : "暂停滚动";
      noticePause.textContent = paused ? "▶" : "Ⅱ";
    };
  }

  const estimate = custom.estimate || {};
  const typeOptions = estimate.types || [];
  const popularityOptions = estimate.popularity || [];
  const requirementOptions = estimate.requirements || [];
  const estimator = el("div", "custom-estimator");
  const form = el("form", "custom-estimator-form");
  form.noValidate = true;

  const privateNote = el("div", "custom-private-note");
  const privateCopy = el("div", "");
  privateCopy.appendChild(el("span", "custom-kicker", custom.promise.label));
  privateCopy.appendChild(el("strong", "", custom.promise.description));
  const pricingCopy = el("div", "custom-private-pricing");
  pricingCopy.appendChild(el("span", "", custom.pricing.label));
  pricingCopy.appendChild(el("strong", "", custom.pricing.title));
  privateNote.appendChild(privateCopy);
  privateNote.appendChild(pricingCopy);

  const formHeader = el("div", "custom-form-header");
  formHeader.appendChild(el("span", "custom-kicker", "需求估算表"));
  formHeader.appendChild(el("h3", "", "创作需求工作台"));
  const formHint = el("p", "", "分四步整理画面，右侧估算会随选择即时更新。");
  formHeader.appendChild(formHint);
  form.appendChild(formHeader);

  const stepDefinitions = [
    { number: "01", label: "基础需求" },
    { number: "02", label: "角色设定" },
    { number: "03", label: "画面细节" },
    { number: "04", label: "参考资料" },
  ];
  const stepNav = el("div", "custom-step-nav");
  stepNav.setAttribute("role", "tablist");
  stepNav.setAttribute("aria-label", "定制需求步骤");
  const stepButtons = stepDefinitions.map((step, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "custom-step-tab";
    button.id = `custom-step-tab-${index + 1}`;
    button.setAttribute("role", "tab");
    button.setAttribute("aria-controls", `custom-step-panel-${index + 1}`);
    button.innerHTML = `<small>${step.number}</small><span>${step.label}</span>`;
    stepNav.appendChild(button);
    return button;
  });
  form.appendChild(stepNav);

  const makeField = (legend, hint) => {
    const field = el("fieldset", "custom-field");
    field.appendChild(el("legend", "", legend));
    if (hint) field.appendChild(el("p", "custom-field-hint", hint));
    return field;
  };
  const makeChoice = (name, option, type = "radio") => {
    const label = el("label", "custom-choice");
    const input = document.createElement("input");
    input.type = type;
    input.name = name;
    input.value = option.value;
    if (option.checked) input.checked = true;
    label.appendChild(input);
    label.appendChild(el("span", "", option.label));
    return label;
  };
  const makeTextInput = (name, labelText, placeholder) => {
    const group = el("label", "custom-input-group");
    group.appendChild(el("span", "", labelText));
    const input = document.createElement("input");
    input.type = "text";
    input.name = name;
    input.className = "custom-text-input";
    input.placeholder = placeholder;
    input.autocomplete = "off";
    group.appendChild(input);
    return { group, input };
  };

  const typeField = makeField("定制类型", "先选一个最接近的类型，之后仍可在私信里补充。");
  const typeSelect = document.createElement("select");
  typeSelect.name = "projectType";
  typeSelect.className = "custom-select";
  typeOptions.forEach((option, index) => {
    const item = document.createElement("option");
    item.value = option.value;
    item.textContent = option.label;
    if (index === 0) item.selected = true;
    typeSelect.appendChild(item);
  });
  typeField.appendChild(typeSelect);
  form.appendChild(typeField);

  const popularityField = makeField("角色是否冷门？", "冷门角色资料较少，会适当增大识别与还原难度。");
  const popularityChoices = el("div", "custom-choice-grid custom-choice-grid-2");
  popularityOptions.forEach((option, index) => popularityChoices.appendChild(makeChoice("popularity", { ...option, checked: index === 0 })));
  popularityField.appendChild(popularityChoices);
  const characterProfile = el("div", "custom-detail-panel custom-character-profile");
  const characterNameField = makeTextInput("characterName", "角色名", "例如：初音未来；多人可用顿号分隔");
  const characterVariantField = makeTextInput("characterVariant", "皮肤 / 装甲", "例如：原版皮肤、终焉装甲");
  characterProfile.appendChild(characterNameField.group);
  characterProfile.appendChild(characterVariantField.group);
  popularityField.appendChild(characterProfile);
  form.appendChild(popularityField);

  const characterField = makeField("同一张图片的角色数量？", "角色越多，关系、遮挡和细节检查越复杂。");
  const characterStepper = el("div", "custom-stepper");
  const decrease = document.createElement("button");
  decrease.type = "button";
  decrease.className = "custom-stepper-button";
  decrease.textContent = "−";
  decrease.setAttribute("aria-label", "减少角色数量");
  const characterCount = document.createElement("input");
  characterCount.type = "number";
  characterCount.name = "characterCount";
  characterCount.min = "1";
  characterCount.max = "8";
  characterCount.value = "1";
  characterCount.setAttribute("aria-label", "角色数量");
  const increase = document.createElement("button");
  increase.type = "button";
  increase.className = "custom-stepper-button";
  increase.textContent = "+";
  increase.setAttribute("aria-label", "增加角色数量");
  characterStepper.appendChild(decrease);
  characterStepper.appendChild(characterCount);
  characterStepper.appendChild(increase);
  characterField.appendChild(characterStepper);
  const characterMultiplier = el("p", "custom-multiplier-note", "当前多人耗时倍率：×1");
  characterField.appendChild(characterMultiplier);
  form.appendChild(characterField);

  const requirementsField = makeField("需要指定哪些细节？", "勾选需要指定的项目，再填写具体要求；指定得越多，修复和检查工作越多。");
  const requirementList = el("div", "custom-requirement-list");
  const requirementInputs = new Map();
  requirementOptions.forEach((option) => {
    const row = el("div", "custom-requirement-row");
    const choice = makeChoice("requirements", option, "checkbox");
    const checkbox = choice.querySelector("input");
    const detail = document.createElement("input");
    detail.type = "text";
    detail.name = `requirement-${option.value}`;
    detail.className = "custom-text-input";
    detail.placeholder = `例如：${option.example}`;
    detail.setAttribute("aria-label", `填写${option.label}`);
    detail.disabled = true;
    checkbox.addEventListener("change", () => {
      detail.disabled = !checkbox.checked;
      row.classList.toggle("is-active", checkbox.checked);
      if (checkbox.checked) detail.focus();
    });
    row.appendChild(choice);
    row.appendChild(detail);
    requirementInputs.set(option.value, { checkbox, detail, row });
    requirementList.appendChild(row);
  });
  requirementsField.appendChild(requirementList);
  form.appendChild(requirementsField);

  const referenceField = makeField("是否有参考？", "参考可以减少方向摸索；要求的还原程度越高，细节对齐与复核越多，最终估算费用越高。");
  const referenceToggle = makeChoice("hasReference", { value: "yes", label: "有参考，会在请求中一并提供", checked: false }, "checkbox");
  referenceField.appendChild(referenceToggle);
  const referencePanel = el("div", "custom-reference-panel");
  referencePanel.hidden = true;
  const referenceAspectField = makeTextInput("referenceAspect", "具体参考的是哪个方面？", "例如：画风、构图、服饰、动作或色彩氛围");
  referencePanel.appendChild(referenceAspectField.group);
  const referenceLabel = el("label", "custom-range-label");
  referenceLabel.appendChild(el("span", "", "参考程度"));
  const referenceValue = el("output", "custom-range-value", "60% · 平衡参考");
  referenceLabel.appendChild(referenceValue);
  referencePanel.appendChild(referenceLabel);
  const referenceRange = document.createElement("input");
  referenceRange.type = "range";
  referenceRange.name = "referenceDegree";
  referenceRange.min = "0";
  referenceRange.max = "100";
  referenceRange.value = "60";
  referenceRange.className = "custom-range";
  referenceRange.setAttribute("aria-label", "参考程度");
  referencePanel.appendChild(referenceRange);
  const freedomChoice = makeChoice("authorFreedom", { value: "yes", label: "允许作者发挥，保留创作空间", checked: true }, "checkbox");
  referencePanel.appendChild(freedomChoice);
  referenceField.appendChild(referencePanel);
  form.appendChild(referenceField);

  const imageField = makeField("图片数量？", "图片越多，总工作量和最终估算费用越高。");
  const imageStepper = el("div", "custom-stepper");
  const imageDecrease = document.createElement("button");
  imageDecrease.type = "button";
  imageDecrease.className = "custom-stepper-button";
  imageDecrease.textContent = "−";
  imageDecrease.setAttribute("aria-label", "减少图片数量");
  const imageCount = document.createElement("input");
  imageCount.type = "number";
  imageCount.name = "imageCount";
  imageCount.min = "1";
  imageCount.max = "30";
  imageCount.value = "1";
  imageCount.setAttribute("aria-label", "图片数量");
  const imageIncrease = document.createElement("button");
  imageIncrease.type = "button";
  imageIncrease.className = "custom-stepper-button";
  imageIncrease.textContent = "+";
  imageIncrease.setAttribute("aria-label", "增加图片数量");
  imageStepper.appendChild(imageDecrease);
  imageStepper.appendChild(imageCount);
  imageStepper.appendChild(imageIncrease);
  imageField.appendChild(imageStepper);
  form.appendChild(imageField);

  const trainingField = makeField("训练图数量？", "训练图越多，素材检查、打标和训练耗时越高。");
  trainingField.hidden = true;
  const trainingStepper = el("div", "custom-stepper");
  const trainingDecrease = document.createElement("button");
  trainingDecrease.type = "button";
  trainingDecrease.className = "custom-stepper-button";
  trainingDecrease.textContent = "−";
  trainingDecrease.setAttribute("aria-label", "减少训练图数量");
  const trainingCount = document.createElement("input");
  trainingCount.type = "number";
  trainingCount.name = "trainingCount";
  trainingCount.min = "20";
  trainingCount.max = "300";
  trainingCount.step = "10";
  trainingCount.value = "50";
  trainingCount.setAttribute("aria-label", "训练图数量");
  const trainingIncrease = document.createElement("button");
  trainingIncrease.type = "button";
  trainingIncrease.className = "custom-stepper-button";
  trainingIncrease.textContent = "+";
  trainingIncrease.setAttribute("aria-label", "增加训练图数量");
  trainingStepper.appendChild(trainingDecrease);
  trainingStepper.appendChild(trainingCount);
  trainingStepper.appendChild(trainingIncrease);
  trainingField.appendChild(trainingStepper);
  form.appendChild(trainingField);

  const stepStage = el("div", "custom-step-stage");
  const stepPanels = stepDefinitions.map((step, index) => {
    const panel = el("section", "custom-step-panel");
    panel.id = `custom-step-panel-${index + 1}`;
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", `custom-step-tab-${index + 1}`);
    const heading = el("div", "custom-step-heading");
    heading.appendChild(el("span", "", step.number));
    heading.appendChild(el("h4", "", step.label));
    panel.appendChild(heading);
    stepStage.appendChild(panel);
    return panel;
  });
  stepPanels[0].append(typeField, imageField, trainingField);
  stepPanels[1].append(popularityField, characterField);
  stepPanels[2].append(requirementsField);
  stepPanels[3].append(referenceField);

  const stepControls = el("div", "custom-step-controls");
  const previousStep = document.createElement("button");
  previousStep.type = "button";
  previousStep.className = "custom-step-control is-previous";
  previousStep.textContent = "← 上一步";
  const stepPosition = el("span", "custom-step-position", "1 / 4");
  const nextStep = document.createElement("button");
  nextStep.type = "button";
  nextStep.className = "custom-step-control is-next";
  nextStep.textContent = "下一步 →";
  stepControls.append(previousStep, stepPosition, nextStep);
  form.append(stepStage, stepControls);

  const result = el("aside", "custom-estimator-result");
  result.setAttribute("aria-live", "polite");
  result.appendChild(el("span", "custom-kicker", "即时估算"));
  const resultTitle = el("h3", "", "需求还没填完");
  result.appendChild(resultTitle);
  const resultLead = el("p", "custom-result-lead", "完成左侧表格后，这里会显示当前估算。");
  result.appendChild(resultLead);
  const recipe = el("p", "custom-recipe", "正在整理画面配方…");
  recipe.setAttribute("aria-label", "当前画面配方");
  result.appendChild(recipe);
  const budgetStat = el("div", "custom-final-cost");
  budgetStat.appendChild(el("span", "", "最终估算费用"));
  const budgetValue = el("strong", "", "--");
  budgetValue.className = "custom-budget-value";
  budgetStat.appendChild(budgetValue);
  result.appendChild(budgetStat);
  const budgetGuidance = el("div", "custom-budget-guidance");
  const costFactors = el("p", "custom-budget-factors");
  (custom.pricing.factorsNote || "").split(/(【[^】]+】)/).forEach((part) => {
    costFactors.appendChild(el(part.startsWith("【") ? "strong" : "span", "", part));
  });
  budgetGuidance.append(costFactors, el("p", "custom-budget-prompt", custom.pricing.budgetPrompt));
  result.appendChild(budgetGuidance);
  const makeScoreMeter = (label) => {
    const block = el("div", "custom-score-meter");
    const head = el("div", "custom-score-head");
    head.appendChild(el("span", "", label));
    const value = el("strong", "", "--");
    const unit = el("small", "", "/10");
    value.appendChild(unit);
    head.appendChild(value);
    block.appendChild(head);
    const segments = el("div", "custom-score-segments");
    const segmentNodes = Array.from({ length: 10 }, (_, index) => {
      const segment = el("span", "");
      segment.style.setProperty("--segment", String(index));
      segments.appendChild(segment);
      return segment;
    });
    block.appendChild(segments);
    return { block, value, segmentNodes };
  };
  const scoreGrid = el("div", "custom-score-grid");
  const difficultyMeter = makeScoreMeter("制作难度");
  const timeMeter = makeScoreMeter("耗时评分");
  scoreGrid.appendChild(difficultyMeter.block);
  scoreGrid.appendChild(timeMeter.block);
  result.appendChild(scoreGrid);
  const factors = el("ul", "custom-estimate-factors");
  result.appendChild(factors);
  const actions = el("div", "custom-estimate-actions");
  const bilibili = (data.platformLinks || []).find((link) => link.kind === "bilibili");
  const send = el("a", "custom-contact-primary", "B站私信");
  if (bilibili) {
    send.href = bilibili.url;
    send.target = "_blank";
    send.rel = "noreferrer";
  }
  const copy = document.createElement("button");
  copy.type = "button";
  copy.className = "custom-contact-secondary";
  copy.textContent = "复制需求摘要";
  actions.appendChild(send);
  actions.appendChild(copy);
  result.appendChild(actions);
  const resultNote = el("p", "custom-result-note", "仅为预估参考，请以实际沟通确认结果为准。复制摘要后，可以直接粘贴到 B 站私信。");
  result.appendChild(resultNote);

  estimator.appendChild(form);
  estimator.appendChild(result);
  grid.appendChild(privateNote);
  grid.appendChild(estimator);

  let activeStep = 0;
  const syncSteps = (isLora = false) => {
    const availableSteps = isLora ? [0] : stepDefinitions.map((_, index) => index);
    if (!availableSteps.includes(activeStep)) activeStep = 0;
    form.classList.toggle("is-lora", isLora);
    formHint.textContent = isLora
      ? "Lora 仅按训练类型与训练图数量估算，不包含普通画面委托要求。"
      : "分四步整理画面，右侧估算会随选择即时更新。";
    const firstStepNumber = stepPanels[0].querySelector(".custom-step-heading span");
    const firstStepTitle = stepPanels[0].querySelector(".custom-step-heading h4");
    if (firstStepNumber) firstStepNumber.textContent = isLora ? "LORA" : "01";
    if (firstStepTitle) firstStepTitle.textContent = isLora ? "训练需求" : "基础需求";
    stepButtons.forEach((button, index) => {
      const isAvailable = availableSteps.includes(index);
      const isActive = index === activeStep;
      button.hidden = !isAvailable;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-selected", String(isActive));
      button.tabIndex = isActive ? 0 : -1;
      stepPanels[index].hidden = !isActive;
    });
    const activePosition = availableSteps.indexOf(activeStep);
    previousStep.disabled = activePosition <= 0;
    nextStep.disabled = activePosition >= availableSteps.length - 1;
    stepPosition.textContent = `${activePosition + 1} / ${availableSteps.length}`;
    stepNav.classList.toggle("is-lora", isLora);
    stepControls.classList.toggle("is-lora", isLora);
  };
  const moveStep = (direction) => {
    const isLora = (typeOptions.find((option) => option.value === typeSelect.value) || typeOptions[0])?.kind === "lora";
    const availableSteps = isLora ? [0] : stepDefinitions.map((_, index) => index);
    const nextIndex = availableSteps.indexOf(activeStep) + direction;
    if (nextIndex < 0 || nextIndex >= availableSteps.length) return;
    activeStep = availableSteps[nextIndex];
    syncSteps(isLora);
  };
  stepButtons.forEach((button, index) => button.addEventListener("click", () => {
    activeStep = index;
    syncSteps(false);
  }));
  stepNav.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    moveStep(event.key === "ArrowRight" ? 1 : -1);
    stepButtons[activeStep]?.focus();
  });
  previousStep.addEventListener("click", () => moveStep(-1));
  nextStep.addEventListener("click", () => moveStep(1));

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const rangeCopy = (value) => {
    if (value < 34) return `${value}% · 灵感参考`;
    if (value < 68) return `${value}% · 平衡参考`;
    return `${value}% · 尽量还原`;
  };
  const readForm = () => {
    const type = typeOptions.find((option) => option.value === typeSelect.value) || typeOptions[0];
    const popularity = popularityOptions.find((option) => option.value === form.querySelector("input[name='popularity']:checked")?.value) || popularityOptions[0];
    const requirements = requirementOptions.filter((option) => form.querySelector(`input[name='requirements'][value='${option.value}']`)?.checked);
    const requirementDetails = Object.fromEntries(requirementOptions.map((option) => [option.value, requirementInputs.get(option.value)?.detail.value.trim() || ""]));
    const hasReference = form.querySelector("input[name='hasReference']")?.checked;
    const referenceDegree = Number(referenceRange.value);
    const referenceAspect = referenceAspectField.input.value.trim();
    const freedom = form.querySelector("input[name='authorFreedom']")?.checked;
    const characterName = characterNameField.input.value.trim();
    const characterVariant = characterVariantField.input.value.trim();
    const characters = clamp(Number(characterCount.value) || 1, 1, 8);
    const images = clamp(Number(imageCount.value) || 1, 1, 30);
    const trainingImages = clamp(Number(trainingCount.value) || 50, 20, 300);
    characterCount.value = String(characters);
    imageCount.value = String(images);
    trainingCount.value = String(trainingImages);
    return { type, popularity, requirements, requirementDetails, hasReference, referenceDegree, referenceAspect, freedom, characterName, characterVariant, characters, images, trainingImages };
  };
  const buildEstimate = () => {
    const values = readForm();
    const isLora = values.type.kind === "lora";
    syncSteps(isLora);
    [popularityField, characterField, requirementsField, referenceField, imageField].forEach((field) => { field.hidden = isLora; });
    trainingField.hidden = !isLora;
    characterVariantField.group.hidden = values.popularity.value !== "common";
    requirementInputs.forEach(({ checkbox, detail, row }) => {
      detail.disabled = !checkbox.checked;
      row.classList.toggle("is-active", checkbox.checked);
    });

    let difficulty;
    let timeScore;
    let peopleMultiplier = 1;
    let factorLabels;
    if (isLora) {
      const materialPenalty = values.trainingImages < 50 ? 1 : 0;
      difficulty = clamp(Math.round(values.type.difficulty + materialPenalty), 1, 10);
      timeScore = clamp(Math.round(values.type.time + Math.log2(values.trainingImages / 50) * 1.2), 1, 10);
      factorLabels = [`${values.trainingImages} 张训练图`, values.trainingImages < 50 ? "素材量偏少" : "按训练图规模估算"];
      resultTitle.textContent = `${values.type.label} · ${values.trainingImages} 张训练图`;
      resultLead.textContent = "耗时评分按训练图的检查、打标和训练规模计算。";
    } else {
      const requirementDifficulty = values.requirements.reduce((total, option) => total + option.difficulty, 0);
      const requirementTimeMultiplier = values.requirements.reduce((total, option) => total * (1 + option.time), 1);
      const referenceDifficulty = values.hasReference ? -0.4 + values.referenceDegree / 100 * 2.4 : 0;
      const referenceTimeMultiplier = values.hasReference ? 0.95 + values.referenceDegree / 100 * 0.55 : 1.15;
      const freedomDifficulty = values.hasReference && values.freedom ? -0.7 : 0;
      const freedomTimeMultiplier = values.hasReference && values.freedom ? 0.88 : 1;
      peopleMultiplier = Math.pow(2, values.characters - 1);
      const calculatedDifficulty = Math.round(values.type.difficulty + values.popularity.difficulty + requirementDifficulty + referenceDifficulty + freedomDifficulty);
      difficulty = clamp(values.characters > 4 ? Math.max(6, calculatedDifficulty) : calculatedDifficulty, 1, 10);
      const imageWorkMultiplier = values.images;
      const totalWorkMultiplier = peopleMultiplier * requirementTimeMultiplier * referenceTimeMultiplier * freedomTimeMultiplier * imageWorkMultiplier;
      timeScore = clamp(Math.round(values.type.time + Math.log2(Math.max(1, totalWorkMultiplier)) * 1.12 + values.popularity.time), 1, 10);
      factorLabels = [values.popularity.label, `${values.characters} 个角色`, ...values.requirements.map((item) => item.label)];
      if (values.hasReference) factorLabels.push(`${rangeCopy(values.referenceDegree).split(" · ")[1]}`);
      else factorLabels.push("暂无参考，需先摸索");
      if (values.freedom && values.hasReference) factorLabels.push("允许作者发挥");
      resultTitle.textContent = `${values.type.label} · ${values.images} 张`;
      resultLead.textContent = `基于 ${values.type.label} 的参考分与当前需求计算。`;
    }
    const referenceCostBoost = !isLora && values.hasReference ? values.referenceDegree / 100 * 1.3 : 0;
    const combinedScore = difficulty * 0.48 + timeScore * 0.52 + referenceCostBoost;
    const budget = combinedScore < 3.2 ? "基础" : combinedScore < 5.6 ? "中等" : combinedScore < 7.8 ? "较高" : "高";
    const budgetLevel = budget === "基础" ? "basic" : budget === "中等" ? "medium" : budget === "较高" ? "elevated" : "high";
    const updateMeter = (meter, score) => {
      meter.value.replaceChildren(document.createTextNode(String(score)), el("small", "", "/10"));
      meter.segmentNodes.forEach((segment, index) => segment.classList.toggle("is-active", index < score));
    };
    updateMeter(difficultyMeter, difficulty);
    updateMeter(timeMeter, timeScore);
    budgetValue.textContent = budget;
    budgetValue.dataset.level = budgetLevel;
    recipe.textContent = isLora
      ? `${values.type.label} · ${values.trainingImages} 张训练图`
      : `${values.type.label} · ${values.popularity.label} · ${values.characters} 人 · ${values.hasReference ? rangeCopy(values.referenceDegree).split(" · ")[1] : "暂无参考"}`;
    characterMultiplier.textContent = `当前多人耗时倍率：×${peopleMultiplier}`;
    factors.replaceChildren();
    factorLabels.forEach((label) => factors.appendChild(el("li", "", label)));
    referencePanel.hidden = !values.hasReference;
    referenceValue.textContent = rangeCopy(values.referenceDegree);
    const requirementSummary = values.requirements.map((item) => {
      const detail = values.requirementDetails[item.value];
      return detail ? `${item.label}：${detail}` : item.label;
    });
    const requestDetails = isLora ? [
      `训练图数量：${values.trainingImages} 张`,
    ] : [
      `图片数量：${values.images} 张`,
      `角色数量：${values.characters} 个`,
      `角色热度：${values.popularity.label}`,
      `角色名：${values.characterName || "未填写"}`,
      ...(values.popularity.value === "common" ? [`皮肤 / 装甲：${values.characterVariant || "未填写"}`] : []),
      `指定细节：${requirementSummary.length ? requirementSummary.join("；") : "暂无"}`,
      `参考：${values.hasReference ? `${rangeCopy(values.referenceDegree)}；参考方面：${values.referenceAspect || "未填写"}` : "暂无参考"}`,
      `允许作者发挥：${values.freedom && values.hasReference ? "是" : "否"}`,
    ];
    const summary = [
      "定制需求摘要",
      `类型：${values.type.label}`,
      ...requestDetails,
    ].join("\n");
    copy.dataset.summary = summary;
  };
  [typeSelect, referenceRange, characterCount, imageCount, trainingCount, form].forEach((control) => control.addEventListener("input", buildEstimate));
  form.addEventListener("change", buildEstimate);
  const bindStepper = (button, input, direction, step = 1) => button.addEventListener("click", () => {
    input.value = String(clamp(Number(input.value || input.min) + direction * step, Number(input.min), Number(input.max)));
    buildEstimate();
  });
  bindStepper(decrease, characterCount, -1);
  bindStepper(increase, characterCount, 1);
  bindStepper(imageDecrease, imageCount, -1);
  bindStepper(imageIncrease, imageCount, 1);
  bindStepper(trainingDecrease, trainingCount, -1, 10);
  bindStepper(trainingIncrease, trainingCount, 1, 10);
  copy.addEventListener("click", async () => {
    const summary = copy.dataset.summary || "";
    try {
      await navigator.clipboard.writeText(summary);
      copy.textContent = "已复制摘要";
      window.setTimeout(() => { copy.textContent = "复制需求摘要"; }, 1600);
    } catch {
      copy.textContent = "请手动复制需求摘要";
    }
  });
  buildEstimate();
}


renderCustom();
