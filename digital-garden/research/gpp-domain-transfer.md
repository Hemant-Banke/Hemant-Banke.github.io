---
title: Concept Drift and Domain Transfer for GPP Estimation
date: 2023-06-01
tags: [machine-learning, statistics, thesis]
summary: Master's thesis on transferring supervised GPP models trained on global ecological data to the data-scarce Indian terrain, and quantifying how much can we trust the transfer without ground truth.
byline: Master's Thesis · guided by Prof. Dr. B. Uma Shankar · ISI Kolkata
star: true
dropcap: false
links:
  - label: thesis
    href: /artifacts/project_reports/Improved%20terrestrial%20Gross%20Primary%20Productivity%20(GPP)%20estimation%20using%20multisource%20Data/Project%20Report.pdf
  - label: slides
    href: /artifacts/project_reports/Improved%20terrestrial%20Gross%20Primary%20Productivity%20(GPP)%20estimation%20using%20multisource%20Data/Endterm%20Presentation.pdf
figures:
  - src: /artifacts/figures/gpp-domain-transfer/au-flux-towers.webp
    caption: "Australian flux towers used for training"
  - src: /artifacts/figures/gpp-domain-transfer/rf-importance.webp
    caption: "Random-forest feature importance: LAI and LSWI lead"
  - src: /artifacts/figures/gpp-domain-transfer/india-gpp.webp
    caption: "Estimated GPP over India"
  - src: /artifacts/figures/gpp-domain-transfer/india-drift.webp
    caption: "Estimated concept drift across India"
  - src: /artifacts/figures/gpp-domain-transfer/dle-f1-delta.webp
    caption: "Direct Loss Estimation: F1 against the threshold δ"
---

*Supervisor: Prof. Dr. B. Uma Shankar, ISI Kolkata*

**Please read the detailed work in the attached Thesis report and Slides.**

**Summary**: Improved terrestrial Gross Primary Productivity (GPP) estimation using Multisource Data, over Indian terrain with scarce ground truth. Studied transfer of supervised models trained on global ecological data, to a low-data target domain.

**Description**: GPP is a key indicator of carbon production within a region. It is derived via the eddy covariance technique at FLUXNET towers situated at limited locations globally. I used ML models to extrapolate the GPP estimates globally for regions with little or no data coverage, like the Indian terrain. I sourced remote sensing satellite data in combination with meteorological and topographical data, to produce better estimates than the MODIS MOD17 benchmark. The model was trained on global FLUXNET data, then evaluated and tuned on the data-rich Australian region. For application to the data-scarce Indian terrain, I studied if the model survives domain transfer. I evaluated Virtual Concept Drift via the **Drifter algorithm** using a distance measure between subset regressors, and estimated loss in absence of ground truth via **Direct Loss estimation** using a Child-Nanny architecture. I studied virtual concept drift under the assumption, P(Y|X) i.e. the relationship of GPP with the covariates, remains unchanged globally, but P(X) i.e. distribution of covariates, changes. 

**Outcome**: A statistically grounded multisource model for estimating GPP globally, with better estimates than the popular MODIS MOD17 by NASA. 

**Tools Used**: Python
