import { t, bindText, bindAttribute, clearTranslation, currentLanguage, formatCurrency, applyTranslations } from "../i18n/client";
import { createPhonePrefixControls } from "./calculator/phone-prefix";
import { getRequestErrorTranslation, sendPriceRequest } from "./calculator/request";
import { allowsCalculatorStorage } from "./cookie-preferences";
import { CALCULATOR_STORAGE_KEY } from "../data/cookies";

    const priceCard = document.querySelector("[data-price-card]");

  if (priceCard instanceof HTMLElement) {
    const calculatorUnavailable = priceCard.hasAttribute("data-calculator-unavailable");
    const media = priceCard.querySelector("[data-price-media]");
    const stepContent = priceCard.querySelector(".prices-step-content");
    const label = priceCard.querySelector("[data-price-label]");
    const title = priceCard.querySelector("[data-price-title]");
    const copy = priceCard.querySelector("[data-price-copy]");
    const options = priceCard.querySelector("[data-price-options]");
    const surfaceStep = priceCard.querySelector("[data-price-surface-step]");
    const surfaceInput = priceCard.querySelector("[data-price-surface-input]");
    const surfaceError = priceCard.querySelector("[data-price-surface-error]");
    const supportOptions = priceCard.querySelector("[data-price-support-options]");
    const ceramicStep = priceCard.querySelector("[data-price-ceramic-step]");
    const conditionStep = priceCard.querySelector("[data-price-condition-step]");
    const resultStep = priceCard.querySelector("[data-price-result-step]");
    const resultSpace = priceCard.querySelector("[data-price-result-space]");
    const resultAmount = priceCard.querySelector("[data-price-result-amount]");
    const helpOpenButton = priceCard.querySelector("[data-price-help-open]");
    const conditionHelpOpenButton = priceCard.querySelector("[data-price-condition-help-open]");
    const helpOverlay = document.querySelector("[data-price-help-overlay]");
    const helpTitle = document.querySelector("[data-price-help-title]");
    const helpBody = document.querySelector("[data-price-help-body]");
    const action = priceCard.querySelector("[data-price-action]");
    const actionLabel = priceCard.querySelector("[data-price-action-label]");
    const backButton = priceCard.querySelector("[data-price-back]");
    const backLabel = backButton?.querySelector(".price-back-label");
    const progress = priceCard.querySelector("[data-price-progress]");
    const dots = priceCard.querySelectorAll("[data-price-dot]");
    const extraDot = priceCard.querySelector("[data-price-extra-dot]");
    const estimateCard = document.querySelector("[data-price-estimate]");
    const estimateAmount = document.querySelector("[data-price-estimate-amount]");
    const resultNameInput = priceCard.querySelector("[data-price-result-name]");
    const resultPhoneInput = priceCard.querySelector("[data-price-result-phone]");
    const resultForm = priceCard.querySelector<HTMLFormElement>(".price-result-form");
    const resultPrivacy = resultForm?.querySelector<HTMLInputElement>("[data-privacy-checkbox]");
    const resultSubmit = priceCard.querySelector("[data-price-result-submit]");
    const resultStatus = priceCard.querySelector("[data-price-result-status]");
    const directPanel = priceCard.querySelector("[data-price-direct-panel]");
    const directOpenButton = priceCard.querySelector("[data-price-direct-open]");
    const directForm = priceCard.querySelector("[data-price-direct-form]");
    const directCloseButton = priceCard.querySelector("[data-price-direct-close]");
    const directNameInput = priceCard.querySelector("[data-price-direct-name]");
    const directPhonePrefixSelect = priceCard.querySelector("[data-price-direct-phone-prefix-select]");
    const directPhonePrefixButton = priceCard.querySelector("[data-price-direct-phone-prefix-button]");
    const directPhonePrefixMenu = priceCard.querySelector("[data-price-direct-phone-prefix-menu]");
    const directPhonePrefixCurrent = priceCard.querySelector("[data-price-direct-phone-prefix-current]");
    const directPhonePrefixValue = priceCard.querySelector("[data-price-direct-phone-prefix-value]");
    const directSubmit = priceCard.querySelector("[data-price-direct-submit]");
    const directStatus = priceCard.querySelector("[data-price-direct-status]");
    const storageKey = CALCULATOR_STORAGE_KEY;
    const whatsappUrl = "https://wa.me/34663108027";
    let surfaceErrorTimeout = 0;
    let actionLabelTimeout = 0;
    let estimateTimeout = 0;
    let estimateFrameTimeouts: number[] = [];
    let stepAnimationFrame = 0;
    let introModeTimeout = 0;
    const formatEuros = formatCurrency;
    const phonePrefixSelect = priceCard.querySelector("[data-phone-prefix-select]");
    const phonePrefixButton = priceCard.querySelector("[data-phone-prefix-button]");
    const phonePrefixMenu = priceCard.querySelector("[data-phone-prefix-menu]");
    const phonePrefixCurrent = priceCard.querySelector("[data-phone-prefix-current]");
    const phonePrefixValue = priceCard.querySelector("[data-phone-prefix-value]");
    const phonePrefixControls = createPhonePrefixControls([
      {
        select: phonePrefixSelect,
        button: phonePrefixButton,
        menu: phonePrefixMenu,
        current: phonePrefixCurrent,
        value: phonePrefixValue,
      },
      {
        select: directPhonePrefixSelect,
        button: directPhonePrefixButton,
        menu: directPhonePrefixMenu,
        current: directPhonePrefixCurrent,
        value: directPhonePrefixValue,
      },
    ], currentLanguage);

    const getState = () => ({
      step: priceCard.dataset.step || "1",
      selectedSpace: priceCard.dataset.selectedSpace || "",
      surface: surfaceInput instanceof HTMLInputElement ? surfaceInput.value : "",
      selectedSupport: priceCard.dataset.selectedSupport || "",
      selectedCeramicRemoval: priceCard.dataset.selectedCeramicRemoval || "",
      selectedCondition: priceCard.dataset.selectedCondition || "",
      estimatedPrice: priceCard.dataset.estimatedPrice || "",
    });

    let saveStateTimeout = 0;
    const saveState = () => {
      window.clearTimeout(saveStateTimeout);
      saveStateTimeout = 0;
      if (!allowsCalculatorStorage()) return;
      if (priceCard.dataset.step === "1") {
        removeSavedState();
        return;
      }
      try {
        sessionStorage.setItem(storageKey, JSON.stringify(getState()));
      } catch {
        // The calculator remains usable when browser storage is unavailable.
      }
    };
    const removeSavedState = () => {
      try {
        sessionStorage.removeItem(storageKey);
      } catch {
        // Storage is an enhancement, not a requirement for the flow.
      }
    };

    // Validation stays synchronous; coalesce only the blocking storage write.
    const scheduleSaveState = () => {
      window.clearTimeout(saveStateTimeout);
      saveStateTimeout = window.setTimeout(saveState, 50);
    };
    const flushPendingState = () => {
      if (saveStateTimeout) saveState();
    };
    surfaceInput?.addEventListener("blur", flushPendingState);
    window.addEventListener("pagehide", flushPendingState);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) flushPendingState();
    });

    const animatePriceCardStep = () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (priceCard.hidden) return;

      window.cancelAnimationFrame(stepAnimationFrame);
      priceCard.classList.remove("is-step-entering");

      stepAnimationFrame = window.requestAnimationFrame(() => {
        priceCard.classList.add("is-step-entering");
      });
    };

    priceCard.addEventListener("animationend", (event) => {
      if (event.animationName === "price-card-enter") {
        priceCard.classList.remove("is-step-entering");
      }
    });

    const updateBackButton = () => {
      if (backButton instanceof HTMLButtonElement) {
        const isResultStep = priceCard.dataset.step === "result";
        backButton.hidden = !isResultStep && Number(priceCard.dataset.step || "1") <= 1;
        bindAttribute(backButton, "aria-label", isResultStep ? "common_restart" : "common_back");
      }

      if (backLabel instanceof HTMLElement) {
        bindText(backLabel, priceCard.dataset.step === "result" ? "common_restart" : "common_back");
      }
    };

    const setActiveDots = (step: number) => {
      updateExtraProgressDot();

      const hasCeramicExtraStep = priceCard.dataset.selectedSupport === "ceramica-baldosa";
      const baseActiveStep = hasCeramicExtraStep && step >= 5
        ? (step >= 6 ? 5 : 4)
        : step;

      dots.forEach((dot, index) => {
        dot.classList.toggle("is-active", index < baseActiveStep);
      });

      if (progress) {
        const totalSteps = hasCeramicExtraStep ? 6 : 5;
        bindAttribute(progress, "aria-label", "calculator_progress", { step, total: totalSteps });
      }
    };

    const updateExtraProgressDot = () => {
      if (!(extraDot instanceof HTMLElement)) return;

      const shouldShowExtraDot = priceCard.dataset.selectedSupport === "ceramica-baldosa";
      extraDot.hidden = !shouldShowExtraDot;
      extraDot.classList.toggle("is-visible", shouldShowExtraDot);
      extraDot.classList.toggle("is-active", shouldShowExtraDot && Number(priceCard.dataset.step || "1") >= 5);
    };

    const setActionEnabled = (enabled: boolean) => {
      if (action instanceof HTMLButtonElement) action.disabled = calculatorUnavailable || !enabled;
    };

    const updateResultSubmitState = () => {
      if (!(resultSubmit instanceof HTMLButtonElement)) return;

      const hasName = resultNameInput instanceof HTMLInputElement && resultNameInput.value.trim().length > 0;
      const hasPhone = resultPhoneInput instanceof HTMLInputElement && resultPhoneInput.value.trim().length > 0;
      resultSubmit.disabled = !(hasName && hasPhone && resultPrivacy?.checked) || resultSubmit.classList.contains("is-loading");
    };

    const setActionLabel = (key: string) => {
      if (calculatorUnavailable) key = "calculator_unavailable";
      const text = t(key);
      if (!actionLabel) return;

      window.clearTimeout(actionLabelTimeout);

      if (actionLabel.textContent === text) return;

      actionLabel.classList.add("is-changing");

      actionLabelTimeout = window.setTimeout(() => {
        bindText(actionLabel, key);
        actionLabel.classList.remove("is-changing");
      }, 120);
    };

    const updateSupportActionLabel = () => {
      setActionLabel(priceCard.dataset.step === "4" && priceCard.dataset.selectedSupport === "otro"
        ? "calculator_chat"
        : "calculator_continue");
    };

    const updateSelectedOption = (container: Element | null, selectedValue: string, dataName: string) => {
      if (!(container instanceof HTMLElement)) return;

      container.querySelectorAll(".price-space-option").forEach((item) => {
        if (!(item instanceof HTMLButtonElement)) return;

        item.classList.toggle("is-selected", item.dataset[dataName] === selectedValue);
      });
    };

    const setBaseStepChromeHidden = (hidden: boolean) => {
      [media, label, title, copy].forEach((element) => {
        if (element instanceof HTMLElement) element.hidden = hidden;
      });
    };

    const stepPanels = [options, surfaceStep, supportOptions, ceramicStep, conditionStep, resultStep];
    const showStepPanel = (activePanel: Element | null) => {
      for (const panel of stepPanels) {
        if (panel instanceof HTMLElement) panel.hidden = panel !== activePanel;
      }
    };

    const setDirectContactMode = (enabled: boolean, { animate = true }: { animate?: boolean } = {}) => {
      if (animate && (enabled
        ? stepContent?.classList.contains("is-contact-fading") ||
          (priceCard.classList.contains("is-direct-contact") && !directForm?.classList.contains("is-concealing"))
        : directForm?.classList.contains("is-concealing"))) return;

      window.clearTimeout(introModeTimeout);
      if (stepContent instanceof HTMLElement) stepContent.classList.remove("is-contact-fading", "is-contact-returning");

      const updateMode = () => {
        const restoreFocus = !enabled && directForm?.contains(document.activeElement);
        priceCard.classList.toggle("is-direct-contact", enabled);
        if (directForm instanceof HTMLFormElement) {
          directForm.hidden = !enabled;
          directForm.classList.remove("is-revealing", "is-concealing");
        }

        if (stepContent instanceof HTMLElement) stepContent.classList.remove("is-view-switching");
        if (enabled && directNameInput instanceof HTMLInputElement &&
            !window.matchMedia("(max-width: 902px)").matches) directNameInput.focus({ preventScroll: true });
        if (restoreFocus && directOpenButton instanceof HTMLButtonElement) directOpenButton.focus({ preventScroll: true });
      };

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!animate || reduceMotion || !(stepContent instanceof HTMLElement)) {
        updateMode();
        return;
      }

      if (enabled && directForm instanceof HTMLFormElement) {
        const mobile = window.matchMedia("(max-width: 902px)").matches;
        stepContent.classList.remove("is-view-switching");
        stepContent.classList.add("is-contact-fading");
        if (mobile && directPanel instanceof HTMLElement) {
          directPanel.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, easing: "ease" });
        }
        introModeTimeout = window.setTimeout(() => {
          const previousHeight = mobile ? priceCard.getBoundingClientRect().height : 0;
          priceCard.classList.add("is-direct-contact");
          directForm.hidden = false;
          directForm.classList.remove("is-concealing");
          directForm.classList.add("is-revealing");
          stepContent.classList.remove("is-contact-fading");
          if (mobile) {
            const nextHeight = priceCard.getBoundingClientRect().height;
            priceCard.animate(
              [{ height: `${previousHeight}px` }, { height: `${nextHeight}px` }],
              { duration: 380, easing: "cubic-bezier(.22, 1, .36, 1)" },
            );
          }
        }, 150);
        return;
      }

      if (!enabled && directForm instanceof HTMLFormElement && priceCard.classList.contains("is-direct-contact")) {
        stepContent.classList.remove("is-view-switching");
        directForm.classList.remove("is-revealing");
        directForm.classList.add("is-concealing");
        return;
      }

      stepContent.classList.add("is-view-switching");
      introModeTimeout = window.setTimeout(updateMode, 150);
    };

    directForm?.addEventListener("animationend", (event) => {
      if (!(event instanceof AnimationEvent) || event.animationName !== "direct-contact-reveal") return;

      // The last block changes with the direction of the staggered sequence.
      if (directForm.classList.contains("is-concealing") &&
          event.target instanceof HTMLElement && event.target.id === "priceDirectContactTitle") {
        setDirectContactMode(false, { animate: false });
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          stepContent?.classList.add("is-contact-returning");
        }
      } else if (directForm.classList.contains("is-revealing") && event.target === directSubmit) {
        directForm.classList.remove("is-revealing");
        if (directNameInput instanceof HTMLInputElement &&
            !window.matchMedia("(max-width: 902px)").matches) directNameInput.focus({ preventScroll: true });
      }
    });

    stepContent?.addEventListener("animationend", (event) => {
      if (event.target === stepContent) stepContent.classList.remove("is-contact-returning");
    });

    const configureStepColumns = (isIntro: boolean) => {
      if (directPanel instanceof HTMLElement) directPanel.hidden = !isIntro;
      if (isIntro && media instanceof HTMLElement) media.hidden = true;
      if (!isIntro) setDirectContactMode(false, { animate: false });
    };

    const spaceKeys: Record<string, string> = {
      "vivienda": "space_home", "garaje": "space_garage",
      "local-comercial": "space_business", "industria": "space_industry", "exterior": "space_outdoor",
    };
    const supportKeys: Record<string, string> = {
      "hormigon": "support_concrete", "mortero-autonivelante": "support_screed",
      "ceramica-baldosa": "support_tiles", "otro": "support_other",
    };
    const conditionKeys: Record<string, string> = {
      "excelente": "condition_excellent", "buen-estado": "condition_good",
      "pequenas-reparaciones": "condition_minor", "reparacion-importante": "condition_major",
    };
    const getSpaceKey = () => spaceKeys[priceCard.dataset.selectedSpace || "vivienda"] || "space_home";
    const getSpaceLabel = () => t(getSpaceKey());
    const getSupportLabel = () => t(supportKeys[priceCard.dataset.selectedSupport || ""] || "common_unselected");
    const getConditionLabel = () => t(conditionKeys[priceCard.dataset.selectedCondition || ""] || "common_unselected");
    const getCeramicRemovalLabel = () => {
      if (priceCard.dataset.selectedSupport !== "ceramica-baldosa") return t("common_not_applicable");
      return t(({ no: "ceramic_keep", si: "ceramic_remove" })[priceCard.dataset.selectedCeramicRemoval || ""] || "common_unselected");
    };

    const priceMultipliers: { space: Record<string, number>; condition: Record<string, number> } = {
      space: {
        "vivienda": 1,
        "garaje": 1.06,
        "local-comercial": 1.10,
        "industria": 1.20,
        "exterior": 1.15,
      },
      condition: {
        "excelente": 1,
        "buen-estado": 1.1,
        "pequenas-reparaciones": 1.2,
        "reparacion-importante": 1.5,
      },
    };

    const getSupportMultiplier = () => {
      if (priceCard.dataset.selectedSupport !== "ceramica-baldosa") return 1;

      return priceCard.dataset.selectedCeramicRemoval === "si" ? 1.4 : 1;
    };

    const calculateEstimatedPrice = () => {
      const squareMeters = Number(surfaceInput instanceof HTMLInputElement ? surfaceInput.value : "0");

      if (!Number.isInteger(squareMeters) || squareMeters <= 0) return 0;

      const selectedSpace = priceCard.dataset.selectedSpace || "vivienda";
      const selectedCondition = priceCard.dataset.selectedCondition || "excelente";
      const spaceMultiplier = priceMultipliers.space[selectedSpace] ?? 1;
      const conditionMultiplier = priceMultipliers.condition[selectedCondition] ?? 1;

      return Math.round(squareMeters * 10 * spaceMultiplier * getSupportMultiplier() * conditionMultiplier);
    };

    const updateResultAmount = () => {
      const estimate = calculateEstimatedPrice();
      const lowerEstimate = Math.round(estimate * 0.9);
      const upperEstimate = Math.round(estimate * 1.1);

      priceCard.dataset.estimatedPrice = String(estimate);

      if (resultAmount) {
        bindText(resultAmount, "result_range", { min: formatEuros(lowerEstimate), max: formatEuros(upperEstimate) });
      }
    };

    const getResultRange = () => {
      const estimate = calculateEstimatedPrice();
      const lowerEstimate = Math.round(estimate * 0.9);
      const upperEstimate = Math.round(estimate * 1.1);

      return t("result_range", { min: formatEuros(lowerEstimate), max: formatEuros(upperEstimate) });
    };

    const getPriceRequestPayload = () => {
      const fullName = resultNameInput instanceof HTMLInputElement ? resultNameInput.value.trim() : "";
      const phone = resultPhoneInput instanceof HTMLInputElement ? resultPhoneInput.value.trim() : "";
      const prefix = phonePrefixValue instanceof HTMLInputElement ? phonePrefixValue.value : "";
      const squareMeters = surfaceInput instanceof HTMLInputElement ? surfaceInput.value.trim() : "";

      return {
        fullName,
        phone,
        phonePrefix: prefix,
        priceRange: getResultRange(),
        space: getSpaceLabel(),
        squareMeters,
        support: getSupportLabel(),
        ceramicRemoval: getCeramicRemovalLabel(),
        condition: getConditionLabel(),
        privacyAccepted: String(resultPrivacy?.checked === true),
      };
    };

    const setResultStatus = (key: string, type = "") => {
      if (!(resultStatus instanceof HTMLElement)) return;

      bindText(resultStatus, key);
      resultStatus.dataset.status = type;
    };

    const submitPriceRequest = async () => {
      if (!(resultSubmit instanceof HTMLButtonElement) || resultSubmit.disabled) return;

      const payload = getPriceRequestPayload();
      if (!payload.fullName || !payload.phone || payload.privacyAccepted !== "true") {
        updateResultSubmitState();
        return;
      }

      resultSubmit.disabled = true;
      resultSubmit.classList.add("is-loading");
      setResultStatus("request_sending", "loading");

      let sent = false;
      try {
        await sendPriceRequest(payload);
        sent = true;
        setResultStatus("request_success", "success");
      } catch (error) {
        setResultStatus(getRequestErrorTranslation(error), "error");
      } finally {
        resultSubmit.classList.remove("is-loading");
        if (!sent) updateResultSubmitState();
      }
    };

    const setDirectStatus = (key = "", type = "") => {
      if (!(directStatus instanceof HTMLElement)) return;

      if (key) bindText(directStatus, key);
      else clearTranslation(directStatus);
      directStatus.dataset.status = type;
    };

    let directValidationRequested = false;
    let directSending = false;
    let directSent = false;
    let directCooldownUntil = 0;
    let directCooldownTimer = 0;
    const directSubmitLabel = directSubmit?.querySelector("[data-i18n]") ?? null;
    const finishDirectCooldown = () => {
      if (!directSent) return;
      const remaining = directCooldownUntil - Date.now();
      if (remaining > 0) {
        window.clearTimeout(directCooldownTimer);
        directCooldownTimer = window.setTimeout(finishDirectCooldown, remaining);
        return;
      }
      directSent = false;
      directSubmit?.removeAttribute("aria-disabled");
      bindText(directSubmitLabel, "calculator_direct_submit");
      setDirectStatus();
      updateDirectValidation();
    };
    let directValidationTimeout = 0;
    const directValidationGroups = Array.from(
      directForm?.querySelectorAll<HTMLElement>(".price-direct-contact__fields > label, .price-direct-contact__fields > fieldset, [data-privacy-consent]") ?? [],
    ).map((group, index) => {
      const inputs = Array.from(group.querySelectorAll<HTMLInputElement>('input:not([type="hidden"])'));
      const error = document.createElement("span");
      error.className = "price-direct-contact__field-error";
      error.id = `direct-contact-error-${index}`;
      error.hidden = true;
      error.setAttribute("aria-live", "polite");
      group.append(error);
      inputs.forEach(input => input.setAttribute("aria-describedby", error.id));
      return { inputs, error };
    });

    const updateDirectValidation = () => {
      let valid = true;
      for (const { inputs, error } of directValidationGroups) {
        const missing = inputs.some(input => input.required && (
          input.type === "radio" ? !inputs.some(option => option.checked)
            : input.type === "checkbox" ? !input.checked : !input.value.trim()
        ));
        const invalid = missing || inputs.some(input => !input.validity.valid);
        valid = valid && !invalid;
        const showError = directValidationRequested && invalid;
        if (showError) bindText(error, inputs.some(input => input.type === "checkbox")
          ? "privacy_required_error" : missing ? "form_required_error" : "form_email_error");
        error.hidden = !showError;
        inputs.forEach(input => input.setAttribute("aria-invalid", String(showError)));
      }
      directSubmit?.classList.toggle("is-incomplete", !valid);
      if (directSubmit instanceof HTMLButtonElement) directSubmit.disabled = directSending;
      directForm?.classList.toggle("has-errors", directValidationRequested && !valid);
      return valid;
    };

    directForm?.addEventListener("input", () => {
      if (!directSending && !directSent) {
        setDirectStatus();
      }
      updateDirectValidation();
    });
    directForm?.addEventListener("change", () => {
      if (!directSending && !directSent) {
        setDirectStatus();
      }
      updateDirectValidation();
    });
    updateDirectValidation();

    const submitDirectRequest = async () => {
      finishDirectCooldown();
      if (directSent) {
        setDirectStatus("request_cooldown", "info");
        return;
      }
      if (directSending || !(directForm instanceof HTMLFormElement)) return;
      window.clearTimeout(directValidationTimeout);
      directValidationRequested = true;
      if (!updateDirectValidation()) {
        directValidationTimeout = window.setTimeout(() => {
          directValidationRequested = false;
          updateDirectValidation();
        }, 3000);
        directForm?.querySelector<HTMLInputElement>('[aria-invalid="true"]')?.focus({ preventScroll: true });
        return;
      }
      directValidationRequested = false;
      const fields = new FormData(directForm);
      const payload = {
        requestType: "direct-quote",
        fullName: `${String(fields.get("direct-full-name") || "").trim()} ${String(fields.get("direct-last-name") || "").trim()}`,
        email: String(fields.get("direct-email") || "").trim(),
        phone: String(fields.get("direct-phone") || "").trim(),
        phonePrefix: String(fields.get("direct-phone-prefix") || ""),
        space: String(fields.get("direct-space") || ""),
        privacyAccepted: String(directForm.querySelector<HTMLInputElement>("[data-privacy-checkbox]")?.checked === true),
      };
      directSending = true;
      directForm.setAttribute("aria-busy", "true");
      directSubmit?.classList.add("is-loading");
      updateDirectValidation();
      setDirectStatus("request_sending", "loading");
      try {
        await sendPriceRequest(payload);
        directSent = true;
        directCooldownUntil = Date.now() + 60000;
        window.clearTimeout(directCooldownTimer);
        directCooldownTimer = window.setTimeout(finishDirectCooldown, 60000);
        directSubmit?.setAttribute("aria-disabled", "true");
        bindText(directSubmitLabel, "request_sent_label");
        setDirectStatus("request_success", "success");
      } catch (error) {
        setDirectStatus(getRequestErrorTranslation(error), "error");
      } finally {
        directSending = false;
        directForm.removeAttribute("aria-busy");
        directSubmit?.classList.remove("is-loading");
        updateDirectValidation();
      }
    };

    window.addEventListener("pagehide", () => window.clearTimeout(directValidationTimeout));

    const helpContent: Record<string, { title: string; body: string[] }> = {
      ceramic: { title: "help_ceramic_title", body: ["help_ceramic_one", "help_ceramic_two"] },
      condition: { title: "help_condition_title", body: ["help_condition_copy"] },
    };

    const openHelpModal = (contentType = "ceramic") => {
      const content = helpContent[contentType] || helpContent.ceramic;
      bindText(helpTitle, content.title);
      if (helpBody instanceof HTMLElement) {
        helpBody.replaceChildren(...content.body.map(key => {
          const paragraph = document.createElement("p");
          bindText(paragraph, key);
          return paragraph;
        }));
      }
      if (helpOverlay instanceof HTMLElement) {
        helpOverlay.hidden = false;
        window.requestAnimationFrame(() => helpOverlay.classList.add("is-open"));
      }
    };

    const closeHelpModal = () => {
      if (!(helpOverlay instanceof HTMLElement)) return;

      helpOverlay.classList.remove("is-open");
      window.setTimeout(() => {
        if (!helpOverlay.classList.contains("is-open")) helpOverlay.hidden = true;
      }, 160);
    };

    const resetStepScroll = () => {
      if (stepContent instanceof HTMLElement) stepContent.scrollTop = 0;
    };

    const setStepOne = ({ animate = false } = {}) => {
      priceCard.dataset.step = "1";
      priceCard.dataset.view = "intro";

      setBaseStepChromeHidden(false);
      configureStepColumns(true);
      setDirectContactMode(false, { animate: false });
      bindText(title, "calculator_title_intro");
      bindText(copy, "calculator_copy_intro");
      showStepPanel(null);
      resetStepScroll();
      closeHelpModal();
      setActionLabel("calculator_start");

      setActiveDots(1);
      setActionEnabled(true);
      updateBackButton();
      if (animate) animatePriceCardStep();
      saveState();
    };

    const setStepTwo = ({ animate = false } = {}) => {
      priceCard.dataset.step = "2";
      priceCard.dataset.view = "space";

      setBaseStepChromeHidden(false);
      configureStepColumns(false);
      bindText(title, "calculator_title_space");
      clearTranslation(copy);
      showStepPanel(options);
      resetStepScroll();
      closeHelpModal();
      setActionLabel("calculator_continue");

      setActiveDots(2);
      setActionEnabled(Boolean(priceCard.dataset.selectedSpace));
      updateBackButton();
      if (animate) animatePriceCardStep();
      saveState();
    };

    const setStepThree = ({ animate = false } = {}) => {
      priceCard.dataset.step = "3";
      priceCard.dataset.view = "surface";

      setBaseStepChromeHidden(false);
      configureStepColumns(false);
      bindText(title, "calculator_title_surface");
      clearTranslation(copy);
      showStepPanel(surfaceStep);
      resetStepScroll();
      closeHelpModal();
      if (animate && surfaceInput instanceof HTMLInputElement) surfaceInput.focus();
      setActionLabel("calculator_continue");

      setActiveDots(3);
      setActionEnabled(isValidSurfaceValue());
      updateBackButton();
      if (animate) animatePriceCardStep();
      saveState();
    };

    const setStepFour = ({ animate = false } = {}) => {
      priceCard.dataset.step = "4";
      priceCard.dataset.view = "support";

      setBaseStepChromeHidden(false);
      configureStepColumns(false);
      bindText(title, "calculator_title_support");
      clearTranslation(copy);
      showStepPanel(supportOptions);
      resetStepScroll();
      closeHelpModal();

      setActiveDots(4);
      updateSupportActionLabel();
      setActionEnabled(Boolean(priceCard.dataset.selectedSupport));
      updateBackButton();
      if (animate) animatePriceCardStep();
      saveState();
    };

    const setStepFive = ({ animate = false } = {}) => {
      priceCard.dataset.step = "5";
      priceCard.dataset.view = "ceramic-removal";

      setBaseStepChromeHidden(false);
      configureStepColumns(false);
      bindText(title, "calculator_title_ceramic");
      clearTranslation(copy);
      showStepPanel(ceramicStep);
      resetStepScroll();
      setActionLabel("calculator_continue");

      setActiveDots(5);
      setActionEnabled(Boolean(priceCard.dataset.selectedCeramicRemoval));
      updateBackButton();
      if (animate) animatePriceCardStep();
      saveState();
    };

    const setConditionStep = ({ animate = false } = {}) => {
      priceCard.dataset.step = priceCard.dataset.selectedSupport === "ceramica-baldosa" ? "6" : "5";
      priceCard.dataset.view = "condition";

      setBaseStepChromeHidden(false);
      configureStepColumns(false);
      bindText(title, "calculator_title_condition");
      clearTranslation(copy);
      showStepPanel(conditionStep);
      resetStepScroll();
      closeHelpModal();
      setActionLabel("calculator_finish");

      setActiveDots(Number(priceCard.dataset.step || "5"));
      setActionEnabled(Boolean(priceCard.dataset.selectedCondition));
      updateBackButton();
      if (animate) animatePriceCardStep();
      saveState();
    };

    const setResultStep = ({ animate = false } = {}) => {
      priceCard.dataset.step = "result";
      priceCard.dataset.view = "result";

      setBaseStepChromeHidden(true);
      configureStepColumns(false);
      showStepPanel(resultStep);
      resetStepScroll();
      bindText(resultSpace, getSpaceKey());
      if (resultStep) applyTranslations(resultStep);
      updateResultAmount();
      updateResultSubmitState();
      closeHelpModal();

      updateBackButton();
      setActionLabel("calculator_start");
      setActionEnabled(true);
      if (animate) animatePriceCardStep();
      saveState();
    };

    const clearEstimateLoadingTimers = () => {
      window.clearTimeout(estimateTimeout);
      estimateTimeout = 0;
      estimateFrameTimeouts.forEach(timeout => window.clearTimeout(timeout));
      estimateFrameTimeouts = [];
    };

    const resetCalculator = () => {
      clearEstimateLoadingTimers();
      removeSavedState();

      if (resultPrivacy) resultPrivacy.checked = false;
      updateResultSubmitState();

      delete priceCard.dataset.selectedSpace;
      delete priceCard.dataset.selectedSupport;
      delete priceCard.dataset.selectedCeramicRemoval;
      delete priceCard.dataset.selectedCondition;
      delete priceCard.dataset.estimatedPrice;

      if (surfaceInput instanceof HTMLInputElement) {
        surfaceInput.value = "";
        surfaceInput.classList.remove("is-out-of-range");
      }

      if (surfaceError instanceof HTMLElement) surfaceError.hidden = true;
      updateSelectedOption(options, "", "space");
      updateSelectedOption(supportOptions, "", "support");
      updateSelectedOption(ceramicStep, "", "ceramicRemoval");
      updateSelectedOption(conditionStep, "", "condition");

      if (estimateCard instanceof HTMLElement) {
        estimateCard.classList.remove("is-visible");
        estimateCard.hidden = true;
      }

      priceCard.hidden = false;
      setStepOne({ animate: true });
      priceCard.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    const runEstimateLoading = () => {
      clearEstimateLoadingTimers();

      priceCard.hidden = true;

      if (estimateCard instanceof HTMLElement) {
        estimateCard.hidden = false;
        requestAnimationFrame(() => estimateCard.classList.add("is-visible"));
      }

      const estimateDuration = 2500;
      const frames = [130, 280, 420, 690, 930, 1180, 1410, 1600];
      const frameDuration = estimateDuration / frames.length;

      frames.forEach((value, index) => {
        estimateFrameTimeouts.push(window.setTimeout(() => {
          if (estimateAmount instanceof HTMLElement) {
            estimateAmount.dataset.amount = String(value);
            estimateAmount.textContent = formatEuros(value);
          }
        }, index * frameDuration));
      });

      estimateTimeout = window.setTimeout(() => {
        if (estimateCard instanceof HTMLElement) {
          estimateCard.classList.remove("is-visible");

          window.setTimeout(() => {
            estimateCard.hidden = true;
            priceCard.hidden = false;
            setResultStep();
          }, 160);
        } else {
          priceCard.hidden = false;
          setResultStep();
        }
      }, estimateDuration);
    };

    const isValidSurfaceValue = () => {
      if (!(surfaceInput instanceof HTMLInputElement)) return false;

      const value = Number(surfaceInput.value);
      return Number.isInteger(value) && value > 0 && value <= 9999999999;
    };

    const setSurfaceLimitError = (hasError: boolean) => {
      window.clearTimeout(surfaceErrorTimeout);

      if (surfaceInput instanceof HTMLInputElement) {
        surfaceInput.classList.toggle("is-out-of-range", hasError);
      }

      if (surfaceError instanceof HTMLElement) {
        surfaceError.hidden = !hasError;
      }

      if (hasError) {
        surfaceErrorTimeout = window.setTimeout(() => {
          if (surfaceInput instanceof HTMLInputElement) {
            surfaceInput.classList.remove("is-out-of-range");
          }

          if (surfaceError instanceof HTMLElement) {
            surfaceError.hidden = true;
          }
        }, 2000);
      }
    };

    directOpenButton?.addEventListener("click", () => {
      if (priceCard.dataset.step !== "1") return;
      setDirectStatus();
      setDirectContactMode(true);
    });

    directCloseButton?.addEventListener("click", () => {
      setDirectStatus();
      setDirectContactMode(false);
    });

    directForm?.addEventListener("submit", (event) => {
      event.preventDefault();
      submitDirectRequest();
    });

    action?.addEventListener("click", () => {
      if (calculatorUnavailable) return;
      if (priceCard.dataset.step === "1") {
        setStepTwo({ animate: true });
        return;
      }

      if (priceCard.dataset.step === "2") {
        setStepThree({ animate: true });
        return;
      }

      if (priceCard.dataset.step === "3" && isValidSurfaceValue()) {
        setStepFour({ animate: true });
        return;
      }

      if (priceCard.dataset.step === "4" && priceCard.dataset.selectedSupport === "otro") {
        window.open(whatsappUrl, "_blank", "noopener,noreferrer");
        return;
      }

      if (priceCard.dataset.step === "4" && priceCard.dataset.selectedSupport === "ceramica-baldosa") {
        setStepFive({ animate: true });
        return;
      }

      if (priceCard.dataset.step === "4" && (
        priceCard.dataset.selectedSupport === "hormigon" ||
        priceCard.dataset.selectedSupport === "mortero-autonivelante"
      )) {
        setConditionStep({ animate: true });
        return;
      }

      if (priceCard.dataset.step === "5" && priceCard.dataset.selectedSupport === "ceramica-baldosa" && priceCard.dataset.selectedCeramicRemoval) {
        setConditionStep({ animate: true });
        return;
      }

      if ((priceCard.dataset.step === "5" || priceCard.dataset.step === "6") && priceCard.dataset.view === "condition" && priceCard.dataset.selectedCondition) {
        runEstimateLoading();
      }
    });

    backButton?.addEventListener("click", () => {
      if (priceCard.dataset.step === "result") {
        resetCalculator();
        return;
      }

      const currentStep = Number(priceCard.dataset.step || "1");

      if (currentStep === 6) {
        setStepFive({ animate: true });
        return;
      }

      if (currentStep === 5) {
        setStepFour({ animate: true });
        return;
      }

      if (currentStep === 4) {
        setStepThree({ animate: true });
        return;
      }

      if (currentStep === 3) {
        setStepTwo({ animate: true });
        return;
      }

      if (currentStep === 2) {
        setStepOne({ animate: true });
      }
    });

    priceCard.addEventListener("click", event => {
      const option = event.target instanceof Element
        ? event.target.closest<HTMLButtonElement>(".price-space-option")
        : null;
      if (!option || !priceCard.contains(option)) return;

      if (option.hasAttribute("data-space")) {
        priceCard.dataset.selectedSpace = option.dataset.space || "";
        updateSelectedOption(options, priceCard.dataset.selectedSpace, "space");
      } else if (option.hasAttribute("data-support")) {
        priceCard.dataset.selectedSupport = option.dataset.support || "";
        updateSelectedOption(supportOptions, priceCard.dataset.selectedSupport, "support");

        if (priceCard.dataset.selectedSupport !== "ceramica-baldosa") {
          delete priceCard.dataset.selectedCeramicRemoval;
          updateSelectedOption(ceramicStep, "", "ceramicRemoval");
        }

        delete priceCard.dataset.selectedCondition;
        updateSelectedOption(conditionStep, "", "condition");

        updateExtraProgressDot();
        setActiveDots(Number(priceCard.dataset.step || "4"));
        updateSupportActionLabel();
      } else if (option.hasAttribute("data-ceramic-removal")) {
        priceCard.dataset.selectedCeramicRemoval = option.dataset.ceramicRemoval || "";
        updateSelectedOption(ceramicStep, priceCard.dataset.selectedCeramicRemoval, "ceramicRemoval");
      } else if (option.hasAttribute("data-condition")) {
        priceCard.dataset.selectedCondition = option.dataset.condition || "";
        updateSelectedOption(conditionStep, priceCard.dataset.selectedCondition, "condition");
      } else {
        return;
      }

      setActionEnabled(true);
      saveState();
    });

    helpOpenButton?.addEventListener("click", () => openHelpModal("ceramic"));
    conditionHelpOpenButton?.addEventListener("click", () => openHelpModal("condition"));

    helpOverlay?.addEventListener("click", (event) => {
      if (event.target === helpOverlay) closeHelpModal();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeHelpModal();
        phonePrefixControls.closeAll();
        if (priceCard.classList.contains("is-direct-contact")) setDirectContactMode(false);
      }
    });

    surfaceInput?.addEventListener("input", () => {
      if (!(surfaceInput instanceof HTMLInputElement)) return;

      const numericValue = surfaceInput.value.replace(/\D/g, "");
      const isOutOfRange = numericValue.length > 10 || Number(numericValue) > 9999999999;

      surfaceInput.value = numericValue.slice(0, 10);
      setSurfaceLimitError(isOutOfRange);
      setActionEnabled(isValidSurfaceValue());
      scheduleSaveState();
    });

    resultNameInput?.addEventListener("input", updateResultSubmitState);
    resultPhoneInput?.addEventListener("input", updateResultSubmitState);
    resultPrivacy?.addEventListener("change", updateResultSubmitState);

    resultForm?.addEventListener("submit", (event) => {
      event.preventDefault();
      submitPriceRequest();
    });

    const restoreState = () => {
      if (calculatorUnavailable) {
        removeSavedState();
        setStepOne();
        return;
      }
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const requestedReset = urlParams.get("reset") === "1";
        const requestedSpace = urlParams.get("space") || "";
        const validSpaces = ["vivienda", "garaje", "local-comercial", "industria", "exterior"];

        if (requestedReset) {
          removeSavedState();

          if (validSpaces.includes(requestedSpace)) {
            priceCard.dataset.selectedSpace = requestedSpace;
            updateSelectedOption(options, requestedSpace, "space");
          }

          setStepOne({ animate: true });
          return;
        }

        const storedState = allowsCalculatorStorage() ? JSON.parse(sessionStorage.getItem(storageKey) || "{}") : {};

        if (typeof storedState.selectedSpace === "string") {
          priceCard.dataset.selectedSpace = storedState.selectedSpace;
          updateSelectedOption(options, storedState.selectedSpace, "space");
        }

        if (surfaceInput instanceof HTMLInputElement && typeof storedState.surface === "string") {
          surfaceInput.value = storedState.surface.replace(/\D/g, "").slice(0, 10);
        }

        if (typeof storedState.selectedSupport === "string") {
          priceCard.dataset.selectedSupport = storedState.selectedSupport;
          updateSelectedOption(supportOptions, storedState.selectedSupport, "support");
          updateExtraProgressDot();
        }

        if (typeof storedState.selectedCeramicRemoval === "string") {
          priceCard.dataset.selectedCeramicRemoval = storedState.selectedCeramicRemoval;
          updateSelectedOption(ceramicStep, storedState.selectedCeramicRemoval, "ceramicRemoval");
        }

        if (typeof storedState.selectedCondition === "string") {
          priceCard.dataset.selectedCondition = storedState.selectedCondition;
          updateSelectedOption(conditionStep, storedState.selectedCondition, "condition");
        }

        if (storedState.step === "result") {
          setResultStep({ animate: true });
          return;
        }

        const restoredStep = Number(storedState.step || 1);

        if (restoredStep >= 6 && priceCard.dataset.selectedSupport === "ceramica-baldosa") {
          setConditionStep({ animate: true });
          return;
        }

        if (restoredStep >= 5 && priceCard.dataset.selectedSupport === "ceramica-baldosa") {
          setStepFive({ animate: true });
          return;
        }

        if (restoredStep >= 5) {
          setConditionStep({ animate: true });
          return;
        }

        if (restoredStep >= 4) {
          setStepFour({ animate: true });
          return;
        }

        if (restoredStep === 3) {
          setStepThree({ animate: true });
          return;
        }

        if (restoredStep === 2) {
          setStepTwo({ animate: true });
          return;
        }
      } catch {
        removeSavedState();
      }

      setStepOne({ animate: true });
    };

    window.addEventListener("i18n:updated", () => {
      phonePrefixControls.refreshLabels();
      if (priceCard.dataset.view === "result") {
        bindText(resultSpace, getSpaceKey());
        updateResultAmount();
      }
      if (estimateAmount instanceof HTMLElement) {
        estimateAmount.textContent = formatEuros(Number(estimateAmount.dataset.amount || 130));
      }
    });

    window.addEventListener("cookie-preferences:change", () => {
      if (allowsCalculatorStorage()) saveState();
      else {
        window.clearTimeout(saveStateTimeout);
        saveStateTimeout = 0;
        removeSavedState();
      }
    });

    restoreState();
    const contactParams = new URLSearchParams(window.location.search);
    if (contactParams.get("contacto") === "1") {
      const contactSpaceBySlug = new Map([
        ["vivienda", "Home"], ["garaje", "Garage"], ["local-comercial", "Business"],
      ]);
      const requestedSpace = contactSpaceBySlug.get(contactParams.get("space") || "");
      for (const input of directForm?.querySelectorAll<HTMLInputElement>('input[name="direct-space"]') ?? []) {
        if (input.value === requestedSpace) input.checked = true;
      }
      if (priceCard.dataset.step !== "1") setStepOne({ animate: false });
      setDirectContactMode(true, { animate: false });
      updateDirectValidation();
    }
  }
