# NEMORE — Website Scientific Copy, V10

Basis: NEMORE MSCA Part B1 (2025 proposal), especially pp. 1–4, 8–10, 14–15. This document is a **site-facing draft**, not a claim of achieved results.

## People & Institutions

**Francesco Trotti — MSCA Postdoctoral Fellow**

Francesco Trotti develops mathematical methods for the modelling, optimization and control of autonomous systems. His research brings together nonlinear control, stochastic planning and safe autonomy, with NEMORE focusing on integrated aircraft co-design, energy-aware multimode flight and environmental resilience.

**Ricardo G. Sanfelice — Scientific Supervisor (UCSC)**

Hybrid dynamical systems and nonlinear control for multimode aerospace systems.

**Andrea Serrani — Scientific Supervisor (UNIBO)**

Nonlinear, adaptive and geometric control for aerospace and autonomous systems.

**Outgoing host: University of California, Santa Cruz**

The 24-month outgoing phase develops the modelling and hybrid/energy-aware control foundations at the Baskin School of Engineering, Department of Electrical and Computer Engineering, with research activities connected to the Cyber-Physical Systems Research Center.

**Return host: University of Bologna**

The 12-month return phase supports integration, wind-adaptive autonomy, research validation and knowledge transfer through the Department of Electrical, Electronic and Information Engineering “Guglielmo Marconi” (DEI).

## Explore Research — Scientific Pillars

### 1. Aircraft Co-design

NEMORE investigates aircraft design as a coupled physical and control-feasibility problem. Geometry, aerodynamic surfaces, propulsion, independent rotor tilting, actuator dynamics and energy limits are evaluated together. Candidate configurations are screened against hover and cruise trim, continuous transition feasibility and attainable force/moment authority; increasingly detailed models are used to refine uncertain assessments.

**Research question:** Which aircraft morphologies can satisfy a multimode environmental mission while remaining physically feasible and controllable?

**Illustrative mathematical formulation (LaTeX):**

```latex
\begin{aligned}
 \min_{d,\,\mathbf{x},\,\mathbf{u}}\quad& J_{\mathrm{mission}}(d,\mathbf{x},\mathbf{u})\\
 \mathrm{s.t.}\quad&\dot x_k=f_{\sigma_k}(x_k,u_k;d),\\
 &(d,\mathbf{x},\mathbf{u})\in\mathcal F_{\mathrm{trim}}\cap\mathcal F_{\mathrm{transition}}\\
 &\qquad\cap\mathcal F_{\mathrm{authority}}\cap\mathcal F_{\mathrm{energy}}.
\end{aligned}
```

**Status:** Scientific formulation shown here is an illustrative co-design problem, not a completed optimization result.

### 2. Hybrid Flight Control

Hover, transition and cruise operate under different aerodynamic and actuation regimes. This pillar investigates a hybrid supervisory architecture that coordinates operating modes and their transitions with continuous flight control and constrained dynamic allocation. The central challenges are maintaining feasible trajectories, respecting actuator limits and developing formal stability and robustness guarantees.

**Research question:** How can multimode flight be coordinated while keeping transitions feasible and commanded forces and moments achievable?

**Illustrative mathematical formulation (LaTeX):**

```latex
\begin{aligned}
 \dot x &= f_{\sigma}(x,u),& \sigma^{+} &= \Gamma(\sigma,x),\\
 \tau_{\mathrm{cmd}}&\in B_{\sigma}(x)\,\mathcal U_{\sigma}. 
\end{aligned}
```

**Status:** Hybrid feedback guarantees are research objectives; no closed-loop theorem is claimed by this website.

### 3. Regenerative Propulsion

NEMORE proposes that selected propulsors may switch between producing thrust and harvesting energy when flight conditions allow. An energy manager evaluates propulsion–regeneration decisions jointly with flight dynamics, power limits and control allocation. The scientific objective is to assess whether energy recovery can contribute to mission endurance without degrading required flight performance or safety.

**Research question:** Under which physical and aerodynamic conditions can regenerative operation deliver a useful net-energy benefit?

**Illustrative mathematical formulation (LaTeX):**

```latex
\dot E_b = \eta_{\mathrm{rec}} P_{\mathrm{harv}} - P_{\mathrm{prop}} - P_{\mathrm{aux}}
```

**Status:** Regeneration is conditional; recovery efficiency and any endurance gains require physical validation.

### 4. Wind Adaptive Autonomy

Instead of relying solely on reactive disturbance rejection, NEMORE investigates an autonomy layer that estimates local wind and thermal currents and uses those estimates to adapt mission references, route choices and operational decisions. This layer interfaces with hybrid control and energy management while accounting for model uncertainty, achievable flight conditions and mission constraints.

**Research question:** How can environmental estimates improve mission decisions while preserving feasible, resilient flight?

**Illustrative mathematical formulation (LaTeX):**

```latex
\begin{aligned}
 \hat w_t &= \mathcal E(y_{0:t},u_{0:t}),\\
 r^{\star} &= \underset{r\in\mathcal R_{\mathrm{feas}}}{\operatorname{arg\,min}}\; J_{\mathrm{mission}}(r;\hat w_t).
\end{aligned}
```

**Status:** Wind estimation, adaptation and the benefits of predictive planning are research directions to be evaluated.

## Scientific interpretation notes

- **Co-design:** `d` denotes morphology/physical design variables. `x_k,u_k` denote phase-wise state/input trajectories; the sets encode feasibility constraints (including physically valid transitions, available control authority and energy). This formulation does not presume a specific feedback controller or demonstrate global convergence.

- **Hybrid control:** `sigma` is the current discrete flight mode; `Gamma` is an illustrative mode-update rule. `B_sigma U_sigma` is the attainable force/moment set. Closed-loop guarantees are project aims, not established here.

- **Regeneration:** `E_b` is stored battery energy, `P_harv` potential recovered electrical power subject to feasibility, `P_prop` propulsion power and `P_aux` auxiliary power. Actual gains depend on conversion losses and mission conditions.

- **Wind adaptation:** `E` is a conceptual estimator; `r` represents a mission/reference decision. A feasible set restricts planner choices. This is a planned algorithmic layer, not a verified implementation.

- Preserve the V8 navy/ice/white visual design, schematic highlighting, existing hero and environmental images. The photos attached by the project lead are now the local profile and campus assets.

- Correct links: https://sites.google.com/view/francescotrotti/home and https://www.unibo.it/sitoweb/andrea.serrani.

- Name role as **Scientific Supervisors** for both professors. In final approval, verify photo publishing permission and institution logo rights before the public launch.
