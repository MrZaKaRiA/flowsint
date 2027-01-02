# Changelog

All notable changes to Flowsint will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

### [1.3.2](https://github.com/flowsint/flowsint/compare/v1.3.1...v1.3.2) (2027-01-02)


### Bug Fixes

* **import:** speed up imports and keep unknown values as phrases ([93ed4ee](https://github.com/flowsint/flowsint/commit/93ed4eeafd01bed49290bcbf343eb73a5c42e55a))

### [1.3.1](https://github.com/flowsint/flowsint/compare/v1.3.0...v1.3.1) (2027-01-01)


### Bug Fixes

* **import:** accept files larger than 1 MB ([8e31a78](https://github.com/flowsint/flowsint/commit/8e31a78fcfbdaab6ee371c46dd67bf3b328674f9))

## [1.3.0](https://github.com/flowsint/flowsint/compare/v1.2.15...v1.3.0) (2027-01-01)


### Features

* **api:** return the collaborators of each investigation ([37edcb3](https://github.com/flowsint/flowsint/commit/37edcb3f242193e27a6e89f8d50fdc205e6f4a09))
* **app:** centralize keyboard shortcuts with tinykeys and add shift selection and fit view ([d00b2de](https://github.com/flowsint/flowsint/commit/d00b2de3f274c46894de1e789740587b27a3f7bb))
* **app:** clear the selection with Escape ([7d9f1aa](https://github.com/flowsint/flowsint/commit/7d9f1aafc76f41f0543a7e1fdfe358f05683be15))
* **app:** colour avatars by their first letter ([0e404c3](https://github.com/flowsint/flowsint/commit/0e404c3a2348ddca1a4c22d10f6604aeff241935))
* **app:** disable template enrichers by default ([4320227](https://github.com/flowsint/flowsint/commit/43202277734b786f5cb73ed05eed80f2af70f2a4))
* **app:** rebuild the sketch view with floating bars and an inspector drawer ([d402554](https://github.com/flowsint/flowsint/commit/d402554871a37c64978bf08c443fc79cdd560f2b))
* **app:** redesign the list pages, cards and empty states ([229ce4e](https://github.com/flowsint/flowsint/commit/229ce4ee7976996c910ade6aa91068fe9d41de46))
* **app:** replace the top bar with a left rail and an inset panel ([9bb3bdd](https://github.com/flowsint/flowsint/commit/9bb3bddfe0605306d63746a227aa381b5aea33ce))
* **app:** show platform shortcut hints in tooltips ([4661649](https://github.com/flowsint/flowsint/commit/466164902bdbf95e0ea2682f2d7e86b9634c624f))
* **app:** toggle the theme in one click ([deae56b](https://github.com/flowsint/flowsint/commit/deae56bfea9ec33b0e400a698a1c3d9b383e44c8))
* **core:** support custom properties on relationships ([198c6f2](https://github.com/flowsint/flowsint/commit/198c6f2b98d44c8db044fca295b2c73838cedf7b))
* **types:** detect Nano (XNO) wallet addresses as CryptoWallet ([5d19d66](https://github.com/flowsint/flowsint/commit/5d19d66505f89d4966bf35a84a8822be1f8783ec))


### Bug Fixes

* **api:** return 422 when no LLM API key is configured ([3720aef](https://github.com/flowsint/flowsint/commit/3720aef657c849830ab3b4cee369e2d86575b5a7))
* **app:** add the remaining sketch view and avatar fixes ([922c7c6](https://github.com/flowsint/flowsint/commit/922c7c61b91fdac26bdb7eacee9dc4aa0025150b))
* **app:** bump lodash and lodash-es to 4.18.1 in the Docker build lockfile ([b700942](https://github.com/flowsint/flowsint/commit/b7009427e9c8273a4ca50a932219d9f1df2864dc))
* **app:** draw node badges like the graph does ([fda55f6](https://github.com/flowsint/flowsint/commit/fda55f6617a4436c9c978204f123b657d57c4643))
* **app:** keep edges selectable with shift and tell a drag from a click ([45da9ac](https://github.com/flowsint/flowsint/commit/45da9acac105dc7130ee323dd135712d3d8143db))
* **app:** open relations by default and share the enrich button ([107dfc5](https://github.com/flowsint/flowsint/commit/107dfc5e3f8377b2d33f7f3764aad3fdcd44aca5))
* **app:** read every shortcut hint from the central registry ([fd1981e](https://github.com/flowsint/flowsint/commit/fd1981e43134c5ac764815388e6aac5cdf82e254))
* **app:** reorder the node details sections ([f841593](https://github.com/flowsint/flowsint/commit/f8415938df82f954d60a77e997d927301f91c395))
* **app:** resolve shared dialog and button imports in the graph legend ([c1ad323](https://github.com/flowsint/flowsint/commit/c1ad3239c25aff428c0d09a3a76cd2be020debd7))
* **app:** serialize merge labels and types and explain known failures ([1149525](https://github.com/flowsint/flowsint/commit/11495251157ae3951465cac26d10f5f772095c14))
* **app:** show a crosshair cursor in selection mode ([9b97f9e](https://github.com/flowsint/flowsint/commit/9b97f9e84412f737e2e3462df15468201c3c6496))
* **app:** track merge priority by node ID and reset it on close ([2651cb0](https://github.com/flowsint/flowsint/commit/2651cb00165c972f1673aac2e4aab52d8070cce3))
* **app:** use the background token in the terminal ([7e19b11](https://github.com/flowsint/flowsint/commit/7e19b1183aa139e96e42235ede84c13ba8d8fd69))
* **core:** keep the relationship label in node neighbors ([dfbf344](https://github.com/flowsint/flowsint/commit/dfbf344f70117ca5d7e9ef551ecf6430aacc5ca3))
* **core:** make node merge work and keep properties and relationship types ([42ff08a](https://github.com/flowsint/flowsint/commit/42ff08abad8bdf3806f180ab8edd5c52d6e3f7bf))
* **deps:** bump lodash and lodash-es to 4.18.1 in the root lockfile ([a8cf218](https://github.com/flowsint/flowsint/commit/a8cf21887faf497563c9f69f327534893d96a99d))
* **deps:** raise maplibre-gl to 5.24.1 ([bc5ca75](https://github.com/flowsint/flowsint/commit/bc5ca753f39ec2d4ec1735da9e3be07da4ebdcde))
* fail domain_to_dns scans when dnsx cannot run ([87f8ba0](https://github.com/flowsint/flowsint/commit/87f8ba0d8c4b0c54132495a6d09a634f31eea953))
* fail domain_to_tls and domain_to_subdomains scans when no tool could run ([e6f0b27](https://github.com/flowsint/flowsint/commit/e6f0b271f39088947913d8d8d7aad0f2b3569472))
* **graph:** label the neighbors preview and stop highlighting the active node's neighbors ([3224e78](https://github.com/flowsint/flowsint/commit/3224e788a697e2b6e4ffd9abf695327a06c7a28a))
* **graph:** refresh the hit area after zoom, pan and drag ([6bdcf5e](https://github.com/flowsint/flowsint/commit/6bdcf5e6653b576fcebc0dadd67cffafe161fd2c))
* **graph:** remove a sketch's graph from Neo4j when it is deleted ([23fb964](https://github.com/flowsint/flowsint/commit/23fb964fcbab8382dd3d9fa02e49d54bcca4efc9)), closes [#230](https://github.com/flowsint/flowsint/issues/230)
* **make:** check Docker Compose before environment setup ([ceba694](https://github.com/flowsint/flowsint/commit/ceba69462c488c197f2d410d45262ce6fd9f5f7c))
* mark scans failed when enrichers fail ([07afb47](https://github.com/flowsint/flowsint/commit/07afb4785892d8963c105d2cb32ec5f8b859a310))
* match graph node hitboxes to rendered shapes and zoom ([9b22c58](https://github.com/flowsint/flowsint/commit/9b22c588be89c788b598078c59fa730d8bc7ba57))
* **types:** keep Username.detect off wallet addresses ([365d094](https://github.com/flowsint/flowsint/commit/365d094baeabe66f682641bc30e2fc7a1b48fae6))


### Documentation

* isolate NumPy startup failures on older virtual CPUs ([672d5d2](https://github.com/flowsint/flowsint/commit/672d5d2fbff8d5b7853fbf5d4d637cd9b3710261))
* isolate the NumPy startup check from Compose services and mounts ([6410c32](https://github.com/flowsint/flowsint/commit/6410c32691df6a7a0224e3d4db2fdc9ae80d8612))


### Code Refactoring

* **app:** use one icon per domain concept ([cf5a900](https://github.com/flowsint/flowsint/commit/cf5a90078977e3ba93d28c9b26ce34e0ba9829fb))
* **types:** reduce built-in types to their core fields ([585a84e](https://github.com/flowsint/flowsint/commit/585a84ed69cb918cea8e9d97081e8194a4c8d3de))

### [1.2.14](https://github.com/flowsint/flowsint/compare/v1.2.13...v1.2.14) (2026-12-05)


### Features

* **app:** new brand logo and coral palette ([a66934a](https://github.com/flowsint/flowsint/commit/a66934a37be8f320dd0d25739bf59ad0234c5fe5))


### Bug Fixes

* **api:** require edit rights to import into a sketch ([e9bad78](https://github.com/flowsint/flowsint/commit/e9bad78b5a5f9aa86e3e4f8b79acc09d8094e492))
* **app:** stop rendering javascript: links in the rich-text editor ([33801dc](https://github.com/flowsint/flowsint/commit/33801dcfaf763c1217b1ce1598d81a17b465c724))
* **core:** declare openai and mistralai deps ([262876a](https://github.com/flowsint/flowsint/commit/262876a6debc8f2657f770173bc346b6e50397e2))
* **core:** judge SSRF destinations by resolved address ([75da5bd](https://github.com/flowsint/flowsint/commit/75da5bdf3ebb9ab63d49a2fd4f63ed87f7efa084))
* **core:** resolve international domain names the way HTTP clients do ([a4a06d5](https://github.com/flowsint/flowsint/commit/a4a06d5915e2f9a3ea16624a5cfa50472a54d551))
* **enrichers:** validate URL parameters before use ([b77aa12](https://github.com/flowsint/flowsint/commit/b77aa121249e30b65e99315ee529e67299d5af09))
* **enrichers:** validate website URLs before fetching them ([de1caf5](https://github.com/flowsint/flowsint/commit/de1caf51aa2824d050403c4d3f8bd0985cb09388))
* **graph:** keep new relationships inside the requested sketch ([680d9f9](https://github.com/flowsint/flowsint/commit/680d9f991ba4188a33b418734cd8f69546bcc3d2))
* **graph:** keep the sketch of a node or relationship server-owned ([06fdec9](https://github.com/flowsint/flowsint/commit/06fdec90e6575f9280fae007aac0e3d5980fbf64))
* **graph:** pass labels and relationship types as query parameters ([a9ef18c](https://github.com/flowsint/flowsint/commit/a9ef18c1e2ba8f9fef4decc718791c8b42b9c459))
* **graph:** refuse Neo4j servers older than 5.26 with a clear error ([574b12b](https://github.com/flowsint/flowsint/commit/574b12bbfc4fc42c4e0f284198c6f950b8c27350))
* stop running on the secrets published in .env.example ([def0fcb](https://github.com/flowsint/flowsint/commit/def0fcb895c7009de53e8fe1ec4495a0c11044e6))


### Code Refactoring

* **enrichers:** tidy URL validation comments ([58a3434](https://github.com/flowsint/flowsint/commit/58a343475c3faffb8bfd49a534492bdd0ef34a73))

### [1.2.12](https://github.com/flowsint/flowsint/compare/v1.2.11...v1.2.12) (2026-08-26)


### Features

* **ci:** add manual release workflow ([e8aa938](https://github.com/flowsint/flowsint/commit/e8aa938e7a14a2bde797f4633ea24e98365ebec1))
* **types:** detect @-prefixed usernames ([d0d37ee](https://github.com/flowsint/flowsint/commit/d0d37ee9f2cd15e4e05c04da8e21f4b217f61b13))


### Bug Fixes

* **ci:** bump frontend node version to 22 ([5ef6f3c](https://github.com/flowsint/flowsint/commit/5ef6f3c630b1fdd0f38697a27ade6fc77950f376))
* **ci:** exclude pure-formatting diffs from the mypy ratchet ([c421126](https://github.com/flowsint/flowsint/commit/c421126fb1bc773a126c8290726c4cb3e8c3dcdf))
* **ci:** isort still disagreed with itself after the previous fix ([9239d40](https://github.com/flowsint/flowsint/commit/9239d4037704292aaca1348b1895614619dc3bb6))
* **ci:** make isort's first-party grouping invocation-independent ([cf69a7e](https://github.com/flowsint/flowsint/commit/cf69a7e088dba55c68debff6b3a9c4f189b35d6b))
* **ci:** make ruff resolvable from the repo root ([61f7112](https://github.com/flowsint/flowsint/commit/61f71126481685222ea9487558042d9dafb795b6))
* **ci:** resolve ruff once in the typecheck ratchet instead of per-file ([3a0ca88](https://github.com/flowsint/flowsint/commit/3a0ca88e10f9597634164366cbf349c5a5ef5219))
* **docker:** relabel nginx.conf bind mount for SELinux hosts ([9554fb4](https://github.com/flowsint/flowsint/commit/9554fb4e9b24cc0329ce64bab44f1d693effe0d9)), closes [#207](https://github.com/flowsint/flowsint/issues/207)
* **enrichers:** dnsx stdin input + configurable Scamalytics API host ([ebda0f4](https://github.com/flowsint/flowsint/commit/ebda0f4c4981cf437ee0da5d597ec4bd19a96ba2))
* **frontend:** clear the small eslint rule violations ([189048e](https://github.com/flowsint/flowsint/commit/189048ea03ef584f15d2921ea74ca40b0285df66))
* **frontend:** disable rule/tool mismatches, fix remaining jsx-key + a refs regression ([929785f](https://github.com/flowsint/flowsint/commit/929785f00e96e75fcc6dbbb3370ec89058673e25))
* **frontend:** document deliberate no-deps effect in image-view-block.tsx ([74ce90f](https://github.com/flowsint/flowsint/commit/74ce90f18d7bd8190ee8c8be5d236606c947a50f))
* **frontend:** fix exhaustive-deps errors blocking the eslint ratchet ([fa8c507](https://github.com/flowsint/flowsint/commit/fa8c5078a7f88622c81a05e5ad984447216d63a2))
* **frontend:** fix first-mount data loss in adjust-during-render sync ([58a3c39](https://github.com/flowsint/flowsint/commit/58a3c39f0bf901c2750528991d0eda1ce12316b6))
* **frontend:** resolve all react-hooks/rules-of-hooks violations ([a620635](https://github.com/flowsint/flowsint/commit/a620635c02ab1c11f692815390c879ab92abb464))
* **frontend:** resolve no-unescaped-entities and ban-ts-comment ([6410091](https://github.com/flowsint/flowsint/commit/64100914d753426cd96362149e33d6d1fde141e2))
* **frontend:** resolve no-unused-vars, fix two real bugs found along the way ([2b988f0](https://github.com/flowsint/flowsint/commit/2b988f034f41f95c968428020bc9b98b3899bebe))
* **frontend:** resolve react-hooks/exhaustive-deps across live code ([73f258f](https://github.com/flowsint/flowsint/commit/73f258f3b105bd1fc9b95ad2eec709195a4cce40))
* **frontend:** resolve react-hooks/refs ([2ea9db5](https://github.com/flowsint/flowsint/commit/2ea9db54d38df92cdd21116817a5dae274db4c2b))
* **frontend:** resolve react-hooks/set-state-in-effect ([0441bc2](https://github.com/flowsint/flowsint/commit/0441bc2313811f10b59047c71876861fec31ac2a))
* **frontend:** resolve react-hooks/static-components ([135c81a](https://github.com/flowsint/flowsint/commit/135c81a03772d0d545abc9ea5a6d39399c59d8a6))
* **frontend:** resolve remaining react-hooks rules (purity, immutability, memoization) ([695fdff](https://github.com/flowsint/flowsint/commit/695fdff4a0f3f27432591e445f40c2f57c58b1ec))
* **frontend:** type GraphNode.nodeProperties/nodeMetadata/neighbors/links ([203d6c1](https://github.com/flowsint/flowsint/commit/203d6c1363abd868c68d829d36505d024f8d01c9))
* **frontend:** type the analysis-service API boundary ([35632bd](https://github.com/flowsint/flowsint/commit/35632bde8195255d45a3a607e87401f7335bcb42))
* **frontend:** type the chat-service API boundary ([f47426d](https://github.com/flowsint/flowsint/commit/f47426d4f2d1847ee96366eae77d7d11f579cbd3))
* **frontend:** type the enricher-service and log-service API boundaries ([704702f](https://github.com/flowsint/flowsint/commit/704702f9cec0888bdc6b8e1856ae0eef7debf6b6))
* **frontend:** type the flow-service API boundary ([7493c37](https://github.com/flowsint/flowsint/commit/7493c37ee445401df7ac3243429a39110cd2d5d4))
* **frontend:** type the graph settings store, drop dead setting types ([37e3f73](https://github.com/flowsint/flowsint/commit/37e3f737477cc43c45a1a030f8716b3cf5f0c189))
* **frontend:** type the graph subsystem's react-force-graph boundary ([e301455](https://github.com/flowsint/flowsint/commit/e3014553a5e126fc0dff8bdad36178cd5cef030e))
* **frontend:** type the investigation-service API boundary ([e0aef87](https://github.com/flowsint/flowsint/commit/e0aef871fb411b39142a25d5e9e6e478be1f66b7))
* **frontend:** type the sketch-service API boundary ([639648a](https://github.com/flowsint/flowsint/commit/639648a882d4bbd7393ef3ca0b0f1ccf360d0957))
* increase Celery healthcheck timeout ([7d1f8a4](https://github.com/flowsint/flowsint/commit/7d1f8a466640a47d13b38c32c0ee5579b68d0278))
* increase Neo4j healthcheck timeout ([7ea453a](https://github.com/flowsint/flowsint/commit/7ea453ad5f4191a3cd68828f577adde81ac5f783))
* **lint:** bring flowsint-api/alembic into ruff's scope ([a05fd13](https://github.com/flowsint/flowsint/commit/a05fd1379f00270b431eb5b34a0f969f926739b2))
* **mypy:** disable import-untyped, the last structural false-positive ([2857745](https://github.com/flowsint/flowsint/commit/28577452b4fb336eed678ff05bdfd13043710c36))
* **mypy:** enable pydantic mypy plugin, fix template_enricher/yaml_loader ([521138d](https://github.com/flowsint/flowsint/commit/521138d1dc58a3378dcbce98ea20836da6ede9ce))
* **mypy:** finish the ratchet backlog — permissions, dockertool, alembic ([441de48](https://github.com/flowsint/flowsint/commit/441de48264403667ecd40816d1f14036b5c878af))
* **mypy:** fix orchestrator/serializer type gaps, scope enricher pattern overrides ([fa1c8e7](https://github.com/flowsint/flowsint/commit/fa1c8e75802482e4e4dbd88ab9a7937ff1c57325))
* **mypy:** relax disallow_untyped_defs for tests across all packages ([b1a6252](https://github.com/flowsint/flowsint/commit/b1a62522195f5b154db4dfaf03251bd81edd1aa2))
* **mypy:** type annotations across enrichers, models, logger, utils ([4289d26](https://github.com/flowsint/flowsint/commit/4289d2630b89828c4762c1d242aee1a6d8299885))
* **mypy:** type flowsint_enrichers/utils.py, mirroring the already-fixed ([a1f8c2d](https://github.com/flowsint/flowsint/commit/a1f8c2da0eb46e903fca6a6d3186f0aefa25e6f5))
* **python:** correctness fixes surfaced by turning flake8 on ([24e1e27](https://github.com/flowsint/flowsint/commit/24e1e276c8d0a4139f00e0a35e28d1acf680f59c))
* **release:** realign version files to latest tag (v1.2.11) ([24177b2](https://github.com/flowsint/flowsint/commit/24177b2572d239c0d87596350378a530bb9ca167))
* **security:** pin minimum TLS version in get_domain_from_ssl ([bb0dfa9](https://github.com/flowsint/flowsint/commit/bb0dfa99f59e6c86c6dd6b72bd8fa025cb59ceed))


### Build System

* **python:** replace black+isort+flake8 with ruff ([8b49497](https://github.com/flowsint/flowsint/commit/8b494979657f81a335197cf31602a6061a6e0a3c))


### Documentation

* add CONTRIBUTING.md with the pre-commit verification checklist ([a284e44](https://github.com/flowsint/flowsint/commit/a284e4446fea60689e45e5cd8396f8cbf4e925cc))


### Code Refactoring

* drop dead get_domain_from_ssl from flowsint_core/flowsint_enrichers ([9082444](https://github.com/flowsint/flowsint/commit/9082444dca98a87d7d9604e6e92274e96cc75074))
* remove dead code from the utils.py triplication ([7228e8a](https://github.com/flowsint/flowsint/commit/7228e8a2107736b5af4d9a20371ca3bf46fb2815))

# Changelog

All notable changes to Flowsint will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
