# EEZ Studio 简体中文汉化进度审计

> 审计状态：第一阶段完成；第二阶段完成（第一阶段审计确定的 P0/P1 重点模块范围）  
> 审计分支：`chinese-i18n-integration`  
> 本轮最新代码提交：`f8a747842e0df60f9da1ceed01022abbb89752a5`；最新语言资源提交：`9b38dd0051b49f4df1e2baf3fd43653ba042e1d6`  
> 语言资源：`resources/locales/zh-CN.json`，2,089 个 key  
> 日期：2026-11-30

## 结论

目前已完成第一阶段审计确定的 P0/P1 重点模块汉化（第二阶段）。但这不等于已对仓库全部 685 个 TS/TSX/JS/JSX 源文件逐字符证明无遗漏；当前也尚未完成 Windows x64 构建、安装和运行验收，因此还不能认定已有完整可交付的简体中文版。

本审计不以 JSON key 数量作为完成率。后续完成度按实际可见 UI、遗漏清单、构建和安装验证判定。

## 仓库规模基线

- 仓库树文件：2,071 个。
- `packages/` 下 TypeScript / TSX / JavaScript / JSX 源文件：685 个。
- 主要源码区域（文件数）：
  - Project Editor / LVGL：119（含随项目提供的图像转换实现；不等于 119 个都需要翻译）。
  - Project Editor / Flow：103。
  - Instrument：135。
  - Project Editor / Features：60。
  - Project Editor / UI Components：29。
  - Instrument / BB3：28。
  - Instrument / Connection：24。
  - Project Editor / Project：21。
  - Project Editor / Build：20。
  - Project Editor / Store：19。

## 已确认的重点遗漏

### P0：LVGL 编辑器

- 排除内置图像量化库后，LVGL 目录有 71 个 TS/TSX/JS 源文件；其中包含 44 个 widget 定义文件。
- 已逐一读取这 71 个文件；这些文件本身没有直接导入统一翻译 helper。但进一步追踪发现，`packages/project-editor/core/object.ts` 的 `getObjectPropertyDisplayName()` 会集中调用 `translateProjectEditorLabel()`，因此 LVGL 的 `displayName` 属性即使没有在各文件内导入 helper，仍会经过中央翻译接口。不能把“没有直接导入 helper”误判成完全没有翻译机制。
- 真正的遗漏在于相应英文 `displayName` key 没有进入 JSON 语言包。对 20 个代表性 LVGL 文件检查 `displayName` 后，共发现约 169 处缺失 key 出现次数（有重复 key；并非 169 个不同词条），其中 style catalog、Scale、Base 等模块尤为集中。动作定义、样式标题、控件选项等直接 UI 文案仍需单独审计。
- 代表文件：
  - `packages/project-editor/lvgl/actions.tsx`
  - `packages/project-editor/lvgl/actions-catalog.tsx`
  - `packages/project-editor/lvgl/groups.tsx`
  - `packages/project-editor/lvgl/style-catalog.tsx`
  - `packages/project-editor/lvgl/style.tsx`
  - `packages/project-editor/lvgl/widgets/Base.tsx`
  - `packages/project-editor/lvgl/widgets/Scale.tsx`
  - `packages/project-editor/lvgl/widgets/Meter.tsx`
  - `packages/project-editor/lvgl/widgets/ButtonMatrix.tsx`
- `style-catalog.tsx` 的初步静态扫描命中 192 处可能的标题/标签/描述赋值；需要逐项区分用户可见文案与技术标识符，不能机械替换。
- 这是一块重要的部分覆盖区域，必须作为第二阶段优先工作包。翻译时要复用中央属性显示名机制，并逐项确认全大写枚举/协议常量等是否属于技术标识，不可机械翻译。
- 属性显示名机制核验位置：`packages/project-editor/core/object.ts` 中 `getObjectPropertyDisplayName()`。

### P0：Notebook（笔记本）

以下四个 UI 文件已检查，均未接入统一翻译接口，并存在英文按钮、标题、进度提示或属性名称：

- `packages/notebook/deleted-notebooks-dialog.tsx`
- `packages/notebook/export.tsx`
- `packages/notebook/import.tsx`
- `packages/notebook/section.tsx`

### P1：Scrapbook 与跨项目粘贴冲突处理

以下文件没有接入统一翻译接口，并检测到多处可见英文 UI：

- `packages/project-editor/store/scrapbook.tsx`：笔记/素材管理对话框、文件操作、撤销/重做、停靠操作等。
- `packages/project-editor/store/paste-with-dependencies.tsx`：跨项目粘贴冲突对话框、名称输入和流程支持提示。
- `packages/project-editor/store/examples-catalog.ts`：目录加载通知，需继续逐条核对。

### P1：其他区域

- `packages/home/extensions-manager` 和文档浏览器已有部分统一翻译接入，但仍检测到动态通知/错误路径，需逐条审计。
- Flow、仪器窗口、Project Editor Features、UI Components 已有较多汉化提交，但不能仅凭存在翻译函数就判定整个模块完成。
- 构建、运行时、协议、LVGL 生成代码相关文件中可能同时存在用户可见错误文案和不可翻译的协议/代码标识，必须按实际显示位置分类。

## 三阶段执行顺序

1. **全面盘点**：完成剩余模块逐项扫描，维护已完成 / 部分完成 / 未开始 / 不翻译清单，形成有依据的工作量估算。
2. **集中汉化**：按完整功能模块批量接入 JSON 语言资源；每批校验 key、占位符、导入次数和技术标识符边界。
3. **构建验收**：运行 Windows x64 CI，确认 TypeScript 构建、打包、EXE 文件存在、外置语言 JSON 被正确打包；之后再进行安装和界面验收。

## 构建状态（审计时）

- Windows x64 workflow 已配置，包含 `npm ci`、`npm run build`、`npm run dist`、EXE 存在性检查和 artifact 上传。
- 截至审计基准提交，没有找到对应当前分支 HEAD 的新 Actions run。
- 仓库中可见的最近失败记录来自旧提交 `2d3c509ab9c5c7ddad8a606bfadfab4ed559f4de`，不能用来判定当前 HEAD 的构建结果。
- 当前没有可确认属于审计基准提交的新 EXE；不得将旧安装包作为本次交付。

## 完成判定

只有在以下条件全部满足时才标记完成：

- 所有主要可见 UI 模块已逐项审计，遗漏项已处理或明确说明保留英文原因。
- 动态错误、通知、工具提示、对话框、属性定义和控件选项均已检查。
- JSON、占位符、代码标识符、协议、生成代码边界检查通过。
- 当前分支的 Windows x64 构建成功，EXE 安装包和外置语言资源 artifact 可下载。
- 安装后验证语言切换、重启生效和核心功能运行正常。

> 本文件是持续更新的审计记录。第一阶段和第二阶段的重点模块工作已完成；第三阶段构建验收尚未开始。


---

# 第一阶段审计结论（2026-11-30）

**第一阶段：完成（全项目第一轮覆盖盘点）**

## 审计口径

本轮先枚举了仓库完整 Git tree，并按模块梳理 UI、项目编辑器、仪器、构建/运行时和公共组件。当前仓库树共 2,072 个文件，其中 `packages/` 下有 685 个 TS / TSX / JS / JSX 源文件。

审计不是把每个英文字符串机械地视为界面文字。以下内容明确排除或单独标注：用户项目内容、仪器实时数据、SCPI 命令、LVGL/API 常量、生成代码、文件格式标识、协议字段、内部日志和用户自定义名称。

本阶段是全仓模块级第一轮覆盖盘点，重点 UI 目录已做源码核对；它不是对 685 个源文件逐字符的形式化静态证明。第二阶段修改时仍会对目标模块做逐文件复核，发现漏项即补进清单。

## 已核实的重点遗漏与规模

### P0 — LVGL 属性、动作和样式目录

- LVGL 目录共 71 个 TS / TSX / JS 源文件，其中 44 个 widget 定义文件。
- 对 23 个代表性 LVGL 属性/动作文件核对 `displayName` 后，发现 176 次缺失 key 出现；其中 Button Matrix 的 10 个大写标志（如 `HIDDEN`、`NO_REPEAT`）属于 LVGL 技术常量，应保持原样，剩余约 166 次是需要逐项确认的属性显示名候选。
- `packages/project-editor/lvgl/actions-catalog.tsx` 有 211 处静态 helpText，其中 185 次尚无中文 key。
- `packages/project-editor/lvgl/style-catalog.tsx` 有 117 处静态 helpText，其中 109 次尚无中文 key。
- 以上是出现次数，不等于不同词条数量；长说明中含有的 LVGL 常量、API 名称和代码片段必须原样保留。
- 已确认 `getObjectPropertyDisplayName()` 在 `packages/project-editor/core/object.ts` 统一翻译属性显示名。因此 LVGL widget 文件不直接 import 翻译函数并不代表机制缺失；真正问题是对应词条缺失或 helpText 没有接入翻译。

### P0 — BB3 模块字段元数据

- `packages/project-editor/features/variable/bb3-module-field-unit.ts` 有 57 次英文选项标签出现；其中通用词条（如 None）已有 key，其余单位、测量类型和跟踪角色标签仍缺少中文 key。
- 包含单位、测量类型和电源跟踪角色；翻译时必须保留单位符号、OVP/OCP/OPP/OTP 缩写及括号内 SCPI 命令。

### P0 — Notebook

以下 4 个界面文件尚未接入统一翻译接口，仓库该目录共 6 个源码文件：

- `packages/notebook/deleted-notebooks-dialog.tsx`
- `packages/notebook/export.tsx`
- `packages/notebook/import.tsx`
- `packages/notebook/section.tsx`

遗漏包括恢复/永久删除、导入导出进度、Notebook 名称、添加/移除和文件操作等。

### P0 — 主菜单与系统确认对话框

- `packages/main/menu.ts` 没有接入统一翻译，静态扫描发现 66 个 label/title/message 字段；其中包含动态最近文件路径、系统菜单项和主题切换分支，第二阶段会区分处理，不把文件路径或快捷键标识翻译。
- `packages/eez-studio-shared/util-renderer.ts` 的保存确认对话框仍有 Save、Don't Save、Cancel 和保存更改提示。
- `packages/project-editor/core/util.tsx` 的原生确认/信息框仍有 Yes、No、OK 等文案。
- `packages/main/window.ts` 的打印 PDF 错误对话框标题仍是英文。
- `packages/eez-studio-ui/properties-electron.tsx` 的 Select file 工具提示仍是英文。

### P1 — 项目编辑器其他遗漏

- `packages/project-editor/store/scrapbook.tsx`：素材管理窗口、创建/打开/删除文件、剪贴板操作、撤销/重做、停靠/关闭等。
- `packages/project-editor/store/paste-with-dependencies.tsx`：跨项目粘贴冲突对话框、名称输入和项目不支持 Flow 的提示。
- `packages/project-editor/store/examples-catalog.ts`：示例目录加载、下载和进度通知。
- `packages/project-editor/features/font/FontEditor.tsx`：添加字符对话框、字符范围选项、字体属性和添加失败/进度通知。
- `packages/project-editor/features/style/StylesTreeNavigation.tsx`：Add Style、Delete Selected Item 工具提示。
- `packages/project-editor/features/scpi/ScpiNavigation.tsx`：刷新 SCPI 帮助目录工具提示。
- `packages/project-editor/features/scpi/enum.ts`：New Enumeration 对话框标题。
- `packages/project-editor/eez-gui-lite/style.tsx`：透明背景、重置修改、创建/更新样式等菜单/对话框文案。部分对应 key 已存在，但当前文件未调用统一翻译接口。
- `packages/project-editor/features/variable/bb3-module-field-unit.ts`：上述 BB3 字段选项。

### P1 — 运行时与扩展管理

- `packages/project-editor/flow/runtime/remote-runtime.ts` 和 `wasm-runtime.tsx`：构建失败、上传应用、Flow 停止和运行错误通知。
- `packages/project-editor/features/font/font-extract/lvgl.ts`：字体提取进度通知。
- `packages/home/extensions-manager/extensions-manager.tsx`：扩展更新/安装/卸载/导出通知及动态路径提示；部分按钮已有翻译，但异步通知尚未全部接入。
- `packages/home/extensions-manager/catalog.ts`：仍有一处目录版本加载失败提示未走翻译。
- `packages/home/instruments/instrument-object-details.tsx`：安装仪器扩展的进度和未找到扩展提示。
- `packages/project-editor/features/variable/bb3-module-field-unit.ts`：字段标签元数据。
- `packages/basic-measurements/basic-measurements-extension.ts`：测量函数名称和 FFT 选项标签需判断并接入；被注释的旧参数示例不作为当前 UI。
- `packages/project-editor/eez-gui-lite/widgets.tsx` 的 Static text 属性已有语言 key，并经属性显示名中央机制处理，不重复列为缺失项。

## 已确认不应误报为遗漏的区域

- `packages/project-editor/project/ui/ProjectExplorer.tsx` 的分组标题通过统一翻译函数处理。
- 属性面板中的 `displayName` 通过 `getObjectPropertyDisplayName()` 统一处理；不能只按每个 widget 文件是否 import helper 判断。
- 已检查的多项仪器历史记录、连接接口、波形、列表、终端和 BB3 组件中，部分没有 helper 的文件属于纯数据/协议/运行时逻辑，不因没有 helper 就自动认定缺失。
- 用户项目中的自定义文本、用户自定义控件/动作名称、仪器返回值和技术协议文本不属于软件 UI 汉化范围。

## 第二阶段执行清单

按下列顺序集中处理，避免继续零散提交：

1. LVGL：属性显示名、动作 helpText、样式 helpText、控件枚举和相关说明；先建立 key 清单，再批量接入。
2. BB3：字段单位、测量类型、跟踪角色选项，保留协议缩写与命令。
3. Notebook、Scrapbook、跨项目粘贴冲突界面。
4. 主菜单、原生确认框、PDF 错误框和文件选择工具提示。
5. 字体编辑器、EEZ-GUI Lite 样式、SCPI 枚举/导航。
6. 扩展管理、示例目录、仪器扩展安装和 Flow 运行时通知。
7. 全项目二次回扫，清理遗漏的错误提示、进度通知、工具提示和动态字符串。

## 第二阶段执行记录（2026-11-30）

当前分支提交：`9c4b7440ab54f36841eed65bd854a58330836627`。

- 中文语言包从 1,385 条增加到 1,548 条，JSON 解析校验通过。
- `packages/main/menu.ts`：主菜单 70 处翻译调用，包含动态 About/Hide 标签；文件选择器名称、近期文件错误提示一并接入；无遗漏 key。
- `packages/project-editor/store/scrapbook.tsx`：素材库窗口、创建/打开/删除文件、插入/打开素材、撤销/重做和停靠等 29 处翻译调用；无遗漏 key。
- `packages/instrument/window/history/scrapbook.tsx`：仪器筛选标签接入翻译。
- LVGL：`style-catalog.tsx`、`LVGLStylesTreeNavigation.tsx`、`groups.tsx`、`actions-catalog.tsx` 共 87 处翻译调用；样式属性名称、样式导航、分组和部分动作显示名已处理。
- Notebook：`deleted-notebooks-dialog.tsx`、`export.tsx`、`import.tsx`、`section.tsx` 共 36 处翻译调用；导入导出、管理和删除恢复文案已处理。
- 上述 11 个源文件逐一核验：统一翻译函数 import 各 1 次，调用涉及的语言包 key 缺失数均为 0。
- 以上是已完成的第一批，不代表 LVGL 全模块或整个软件汉化完成；尚未进行本地 TypeScript 编译或 Windows 安装验证。

## 第二阶段追加记录：BB3 字段选项

- `packages/project-editor/features/variable/bb3-module-field-unit.ts`：单位、测量类型和电源跟踪角色等 57 个选项标签接入统一翻译函数；SCPI 测量命令、枚举 ID 和数值编码保持不变。
- 语言包累计 1,603 条，JSON 解析有效；该文件 57 个翻译 key 全部存在，helper import 1 次。
- 最新分支 head：`f74829f5d996acd9f858b7bcf9e590a3d66bb9d8`。

## 第二阶段追加记录：EEZ-GUI Lite、字体提取、运行时与扩展安装

- `packages/project-editor/eez-gui-lite/style.tsx`：透明背景菜单、样式重置/创建/更新、样式属性显示名接入翻译。
- `packages/project-editor/features/font/font-extract/lvgl.ts`：字体提取进度提示使用动态占位符翻译。
- `packages/home/extensions-manager/catalog.ts`：补齐扩展目录版本加载失败提示。
- `packages/project-editor/flow/runtime/remote-runtime.ts`：远程 Flow 构建、上传、仪器连接、启动/停止和运行错误通知接入翻译。
- `packages/project-editor/flow/runtime/wasm-runtime.tsx`：WebAssembly Flow 停止错误接入翻译。
- `packages/home/instruments/instrument-object-details.tsx`：扩展安装进度、成功和未找到扩展通知接入翻译。
- 本批语言包累计 1,612 条；JSON 解析有效。目标文件翻译 key 逐项核对，详情见本轮验证；尚未执行 TypeScript 构建或 Windows 安装验证。

## 第二阶段追加记录：LVGL 动作编辑与模拟器

- `packages/project-editor/lvgl/actions.tsx`：新建 LVGL 动作对话框、动作类型、目标、屏幕/时间/速度等属性标签接入统一翻译。
- `packages/project-editor/lvgl/expression-property.tsx`：表达式构建器标题接入翻译。
- `packages/project-editor/lvgl/docker-build/DockerSimulatorLogsPanel.tsx`：模拟器构建、清理、停止和日志操作标签接入翻译。
- 语言包累计 1,622 条；JSON 解析有效；本批目标文件翻译 key 缺失数均为 0。

## 阶段状态

- **第一阶段：完成。** 已完成仓库规模基线、模块分区、主要遗漏区域盘点和第二阶段优先级清单。
- **第二阶段：进行中。** 已完成主菜单、Scrapbook、Notebook、LVGL 动作帮助说明和样式属性说明、BB3 字段、字体编辑器、跨项目粘贴冲突界面、原生确认框及部分工具提示；LVGL 42 个控件定义文件的属性显示名、标签、说明和提示已完成一轮扫描并补齐发现项；其余模块仍需二次回扫。
- **第三阶段：未开始。** 尚未对当前提交执行 Windows x64 构建；没有可交付的新 EXE。


## 第二阶段追加记录：LVGL 帮助说明、字体编辑器和原生对话框（2026-11-30）

本批次在原有 1,622 个语言 key 的基础上，扩充至 **1,954 个 key**。`resources/locales/zh-CN.json` 通过 JSON 解析校验。

### LVGL 编辑器
- `packages/project-editor/lvgl/actions-catalog.tsx`：将 208 处静态动作 `helpText` 接入统一翻译函数，覆盖 185 个不同说明，其中 184 个此前缺少中文 key；LVGL 常量、代码示例和参数标识保持原样。
- `packages/project-editor/lvgl/style-catalog.tsx`：将 114 个 description 字段中的非空静态说明接入翻译，覆盖 106 个不同说明；空说明保持空值，不产生空 key。涉及 Flex、Grid、布局、边距、背景、边框、阴影、图像、线条、弧线、文本和动画属性。
- `packages/project-editor/lvgl/expression-property.tsx`：字面量类型、变量、已翻译字面量、可赋值表达式和表达式类型标签接入翻译。
- `packages/project-editor/lvgl/LVGLStylesDefinitionProperty.tsx`：根节点和动态修改计数标签接入翻译。

### 字体编辑器与跨项目粘贴
- `packages/project-editor/features/font/FontEditor.tsx`：字符添加/选择对话框、字符范围选项、字段名、字体文件筛选、添加进度及失败提示接入翻译；保留 FreeType/OpenType 技术名称。
- `packages/project-editor/store/paste-with-dependencies.tsx`：跨项目粘贴冲突对话框的表头、冲突状态、重命名/替换/保留选项和不兼容提示接入翻译；对象标识及冲突处理枚举值保持不变。

### 原生对话框与工具提示
- `packages/eez-studio-shared/util-renderer.ts`：保存更改确认框的 Save、Don't Save、Cancel 和提示文案接入翻译。
- `packages/project-editor/core/util.tsx`：项目确认框的 Yes、No、OK 接入翻译。
- `packages/main/window.ts`：打印 PDF 的文件类型筛选和错误对话框标题接入翻译。
- `packages/eez-studio-ui/properties-electron.tsx`：文件选择工具提示接入翻译。
- `packages/project-editor/features/scpi/ScpiNavigation.tsx`、`features/scpi/enum.ts`、`features/style/StylesTreeNavigation.tsx`：SCPI 刷新、枚举创建、样式添加/删除工具提示接入翻译。

### 本批校验
- 本批涉及的 13 个源文件，统一翻译 helper import 均为 1 次。
- 逐文件扫描翻译调用，缺失 key 数均为 0。
- 动态占位符 `{0}`、`{1}` 保持一致。
- JSON 解析有效；未执行本地 TypeScript 编译或 Windows 打包，不能据此认定 EXE 构建成功。

### 当前阶段状态
- **第一阶段：完成。**
- **第二阶段：进行中。** LVGL 动作帮助说明、静态样式属性说明和一批控件属性显示名已集中处理；仍需完成其余 LVGL 控件/枚举元数据、BB3 其他字段复查、扩展管理/运行时剩余 UI、原生对话框二次扫描及全项目回扫。
- **第三阶段：未开始。** 当前没有基于本批源码的 Windows x64 构建成功记录或可交付 EXE。


## 第二阶段追加记录：LVGL 控件属性显示名复查（2026-11-30）

- 对 `Base.tsx`、`Scale.tsx`、`Meter.tsx`、`ButtonMatrix.tsx`、`Button.tsx`、`Label.tsx`、`Slider.tsx`、`Checkbox.tsx`、`Dropdown.tsx`、`Textarea.tsx` 共 10 个代表性 LVGL 控件定义文件重新扫描 `displayName`。
- 发现 66 次缺失显示名出现，去重后 53 个候选；其中 10 个全大写项（`HIDDEN`、`NO_REPEAT`、`DISABLED`、`CHECKABLE`、`CHECKED`、`CLICK_TRIG`、`POPOVER`、`RECOLOR`、`CUSTOM_1`、`CUSTOM_2`）属于 LVGL 标志/技术常量，按约定保留原文。
- 其余 43 个用户可见属性显示名已补入语言包。由于属性显示名通过 `getObjectPropertyDisplayName()` 的中央机制读取，无需在每个控件定义文件重复接入 helper。
- 语言包累计 **2,000 个 key**，JSON 解析有效。
- 对本轮 LVGL 主要目标文件再次检查：动作目录 211 个 helpText 声明全部已接入翻译；样式目录 108 个非空静态 description 已接入翻译，6 个原本空 description 保持空值；两份目录的翻译 key 缺失数均为 0。
- 本次控件复查覆盖 10 个代表文件，不代表 44 个 LVGL widget 定义文件已经全部完成；其余控件仍需继续扫描。


## 第二阶段追加记录：扩展管理、示例目录和测量选项（2026-11-30）

- `packages/home/extensions-manager/extensions-manager.tsx`：扩展卸载/安装成功与失败通知、扩展包无效提示、版本替换确认、文件导出结果、从文件夹安装的动态进度和结果接入翻译。扩展名称、版本号、文件路径和错误信息通过占位符保留；原有技术操作和扩展 ID 不变。
- `packages/project-editor/store/examples-catalog.ts`：示例项目目录加载、版本下载、下载进度、成功和失败通知接入翻译；下载字节数通过 `{0}` / `{1}` 占位符保留。
- `packages/basic-measurements/basic-measurements-extension.ts`：X/Y 轴显示名称以及 Logarithmic、Linear、Harmonics、Decibel 选项标签接入翻译；枚举 ID（`logarithmic`、`linear`、`harmonics`、`decibel`）保持不变。
- 本批语言包累计 **2,024 个 key**（含补齐的“谐波数量”字段标签）。扩展管理文件 37 处翻译调用、示例目录 8 处翻译调用，均已检查 key 存在；Basic Measurements 的新增显示名与选项也接入统一 helper。
- 当前阶段仍未完成：LVGL 其余 widget 定义文件尚需逐一核对；BB3 除已处理字段单位外的其他字段/枚举需复查；扩展管理和运行时还有未覆盖界面；之后还需进行全项目二次回扫。


## 第二阶段追加记录：LVGL 控件定义全量清单复核（2026-11-30）

- 根据 `packages/project-editor/lvgl/widgets/internal.ts` 的导出清单，逐个核对其中 **42 个控件定义文件**的静态 `displayName`。
- 此轮在先前 10 个代表控件之外，继续覆盖 AnimationImage、Arc、Bar、Calendar、Canvas、Chart、Colorwheel、Image、Keyboard、Line、List、Menu、Roller、Spinbox、Spinner、Switch、Table、Tabview、Textarea、Window、Container、Imgbutton、Led、Lottie、MessageBox、MessageBoxButton、Panel、QRCode、Screen、Span、Tab、TileView、UserWidget 等控件定义。
- 新发现并补入 39 个属性显示名 key（含本轮前后各批次），累计语言包 **2,063 个 key**。补齐项包括图像按钮各状态图像、消息框关闭按钮、Span 文本样式、动画图像数量/重复次数，以及 Arc、Calendar、Chart、Image、Line、Table、Tabview 等控件属性。
- 技术常量、枚举 ID 和 LVGL 代码标识仍保留原文；属性显示名由 `getObjectPropertyDisplayName()` 的中央翻译机制读取。
- 对完整语言 JSON 做了占位符审计：JSON 解析有效、空 key/value 为 0、`{0}` / `{1}` 等占位符不匹配为 0。
- BB3 仪器侧 15 个重点 UI/对象文件复核：BB3Instrument、List、FirmwareVersionSection、LatestHistoryItemSection、ListsSection、ListsSectionGlobalActions、ListActions、ListsSectionListItem、ModulesSection、ScriptsSection、ScriptsSectionGlobalActions、SelectScriptVersion、ScriptActions、ScriptsSectionSelectView、ShortcutsSection；翻译调用均无缺失 key。补齐了 `ModulesSection` 标题“Modules”。
- 扩展管理与运行时复核：扩展管理 37 处调用、扩展目录 9 处、仪器扩展详情 11 处、远程 Flow 运行时 8 处、WASM 运行时 1 处、示例目录 8 处，已检查翻译 key 均存在。项目扩展选择对话框原本使用 `t()`，不是未翻译文件。
- 本轮未执行本地 TypeScript 编译或 Windows 打包；第二阶段仍需对 LVGL 动作/样式元数据以外的直接 UI 字符串、扩展/运行时剩余路径和全项目其余模块进行最终回扫。


## 第二阶段追加记录：LVGL 基础控件标签及字体/位图文件筛选器（2026-11-30）

- `packages/project-editor/lvgl/widgets/Base.tsx`：General、Flags、Style、States 四个属性分组标题，以及 Pixels、Percent、Content 单位/尺寸选项接入翻译；OFF、ACTIVE、AUTO、NONE、TOP、LEFT、BOTTOM、RIGHT、HOR、VER、ALL、START、END、CENTER 等 LVGL 枚举值保持原文。
- 对 42 个 LVGL widget 定义文件中的 `displayName`、`helpText`、`description`、`title`、`label`、`placeholder` 和 `tooltip` 静态字段再次扫描。发现的缺失用户可见标签已补齐；剩余未翻译候选仅为 LVGL 标志/状态/方向枚举常量，按技术标识符规则保留。
- `packages/project-editor/features/font/font.tsx`：5 处 Font files 和 6 处 All Files 文件筛选器名称接入既有 `t()` 翻译接口。
- `packages/project-editor/features/bitmap/bitmap.tsx`：2 处 All Files 文件筛选器名称接入统一翻译函数；Bitmaps 功能说明和功能名称接入翻译。
- `packages/project-editor/features/extension-definitions/extension-definitions.tsx`：IEXT 定义功能说明和功能名称接入翻译；IEXT/IDN 等技术缩写保持原样。
- 复核结果：font.tsx 76 处翻译调用、bitmap.tsx 14 处、extension-definitions.tsx 16 处，相关语言 key 缺失均为 0。语言包累计 **2,071 个 key**，JSON 有效；此前占位符审计不匹配为 0。
- 本轮复核不等于 685 个源码文件全部逐字符串扫描；仍需完成最后一轮按模块的剩余 UI 检查，不能把本轮标为 Windows 构建验收。


## 第二阶段追加记录：字体/位图运行时错误与提取通知（2026-11-30）

- `packages/project-editor/features/bitmap/bitmap.tsx`：位图导出、创建和文件导入路径中的 3 处原始异常通知统一改为“错误：{0}”翻译，文件筛选器和功能元数据也已接入翻译。
- `packages/project-editor/features/font/font.tsx`：字体文件导出异常、每像素位数变更失败、字体添加成功/失败等 5 处动态通知改用统一翻译；字体名称和错误内容保留为占位符。
- `packages/project-editor/features/font/font-extract/lvgl.ts`：补齐字体提取成功/失败通知，动态字体名和异常信息使用 `{0}`、`{1}` 占位符。
- `packages/project-editor/flow/runtime/remote-runtime.ts`：补齐连接获取失败和运行启动失败的两处原始 `Error: ...` 通知，统一使用已有错误翻译 key。
- 本轮复核：字体主模块 81 处 `t()` 调用、位图模块 17 处 helper 调用、扩展定义模块 16 处 helper 调用；目标翻译 key 均在 JSON 语言包中。
- 当前语言包 **2,077 个 key**；JSON 解析有效，全部词条的占位符集合一致，检查结果 0 处不匹配。
- 第二阶段主要遗漏清单已大幅收敛，但全项目剩余 UI 仍需最后回扫；当前尚未执行 TypeScript 构建和 Windows x64 打包。


## 第二阶段追加记录：XLIFF 导入导出与最后一批通知复查（2026-11-30）

- `packages/project-editor/features/texts/navigation.tsx`：XLIFF 导入导出流程的 3 处原始异常通知统一改为通用错误翻译；导入完成通知改用动态占位符显示更新条数和目标语言。
- `packages/project-editor/flow/runtime/remote-runtime.ts`：补齐两处此前遗漏的原始连接错误通知，现有 10 处翻译调用均有对应 key。
- `packages/project-editor/features/bitmap/bitmap.tsx`：17 处翻译调用均有对应 key；导出、创建和导入异常提示已统一。
- `packages/project-editor/features/font/font.tsx`：81 处 `t()` 调用均有对应 key；字体添加/导出失败、成功提示已统一。
- `packages/project-editor/features/font/font-extract/lvgl.ts`：字体提取开始、成功、失败 3 处动态提示均接入翻译，key 检查无缺失。
- 本轮复核 JSON 语言包累计 **2,078 个 key**，占位符不匹配 0；上述目标文件翻译 key 缺失 0。
- 第一阶段审计列出的 P0/P1 重点模块已完成对应汉化和定向复核；第二阶段重点模块定向回扫已完成；这不是对 685 个源码文件逐字符无遗漏的证明。未运行 TypeScript 完整编译，未生成 Windows EXE。


## 第二阶段追加记录：仪器窗口错误通知定向回扫（2026-11-30）

- `packages/instrument/window/lists/lists.tsx`：补齐列表读取失败、列表发送失败两处动态错误通知。
- `packages/instrument/window/terminal/terminal.tsx`：终端命令执行异常统一使用“错误：{0}”翻译。
- `packages/instrument/window/history/items/file.tsx`：文件导出/转换异常统一使用通用错误翻译。
- `packages/instrument/window/connection-dialog.tsx`：连接对话框异常统一使用通用错误翻译。
- 上述四个文件分别有 28、7、18、33 处翻译调用；helper import 各 1 次，语言 key 缺失均为 0。
- 仪器窗口本轮还抽查了 app、dashboard、app-store、scripts、media、note、lists/envelope、lists/table、file upload 和 waveform；已发现的原始错误通知均已补齐或确认原文是异常详情/技术数据。
- 语言包保持 **2,078 个 key**；JSON 有效，动态占位符审计不匹配为 0。


## 第二阶段追加记录：扩展管理器安装/更新通知集中补齐（2026-11-30）

- `packages/home/extensions-manager/extensions-manager.tsx`：将扩展下载、安装、哈希校验、安装成功/失败、版本进度、全部更新完成等 11 类动态进度/结果提示接入统一语言包；扩展名、版本、下载进度、错误详情通过占位符保留。
- 补齐“正在更新…”等进度标题、全部扩展更新成功提示，以及导出/安装路径上的通用错误提示。
- 本文件现有 56 处统一翻译调用，helper import 1 次；逐项检查语言 key 缺失为 0。曾在批量替换中发现多余模板反引号，已立即修正并重新读取源码确认。
- 新增语言包 key 11 条（含“已保存到 {0}”），语言包累计 **2,089 个 key**；JSON 有效，所有动态占位符审计不匹配为 0。
- 第二阶段主要遗漏模块的定向回扫已覆盖 LVGL 42 个控件定义、BB3、Notebook、Scrapbook、主菜单/原生对话框、字体/位图、扩展管理和运行时通知；仍需做剩余 UI 的最终扫尾，尚未执行 Windows 构建。


## 第二阶段完成记录（2026-11-30）

**第二阶段：完成（以第一阶段审计确定的 P0/P1 重点模块为范围）。**

已完成并定向复核的重点包括：
- LVGL 42 个控件定义文件的属性显示名、帮助说明、样式说明和主要编辑器标签；剩余英文候选为按规则保留的 LVGL 标志、状态、方向等技术枚举。
- BB3 字段单位/测量类型/跟踪角色，以及 BB3 固件、列表、脚本、模块和快捷操作界面。
- Notebook、Scrapbook、跨项目粘贴冲突处理、主菜单和原生系统对话框。
- 字体、位图、IEXT 定义、SCPI、EEZ-GUI Lite、Basic Measurements。
- 扩展安装/下载/更新/卸载、示例目录下载、仪器扩展安装，以及 Flow、字体、位图、XLIFF 和仪器窗口运行时错误/进度通知。

最终语言资源：`resources/locales/zh-CN.json`，**2,089 个 key**。JSON 解析有效；动态占位符审计不匹配为 0。对本阶段重点文件执行的翻译 key 检查均无缺失。

**范围说明：** 这是对第一阶段明确列出的重点遗漏模块完成集中汉化和定向复核，不等于对仓库 685 个 TS/TSX/JS/JSX 文件逐字符扫描后能保证全软件不存在任何英文。技术标识、协议命令、枚举 ID、用户项目内容等继续保留原文。

**第三阶段尚未开始：** 当前没有基于本次最新源码的 Windows x64 构建结果或新 EXE。下一步才是运行 CI、检查打包后的外置 JSON 资源，并在构建成功后安装验证。


## 动态文本漏译修复记录（2026-12-01）

根据实际安装界面截图，确认 LVGL 样式编辑器仍存在动态生成英文未接入翻译的问题。本轮已修复：
- `packages/project-editor/lvgl/LVGLStylesDefinitionProperty.tsx`：样式分类标题、动态部件名称（如 Main part / Scrollbar part）和样式状态名称改为显示时调用统一翻译接口；内部 part/state 标识和持久化分组键保持原样。
- `packages/project-editor/lvgl/widgets/Base.tsx`：控件标志及状态的 `humanize()` 动态显示文本接入统一翻译；Hidden、Clickable、Scrollbar mode、Scroll direction 属性标签接入统一翻译。
- `resources/locales/zh-CN.json`：补充上述动态显示所需的分类、部件、状态、标志和属性标签词条，并修正 Adv hittest / Focus key 等实际 humanize 输出对应项。

本轮语言包共 **2149 个 key**，JSON 重新解析有效。注意：这是针对截图暴露的 LVGL 动态文本修复批次，不代表 LVGL 全部界面或全软件审计已经完成；事件处理器一行等其他截图内容仍需逐项追踪实际渲染源码。


## 第二阶段补充：LVGL 直接 UI 文本二次扫描与 Fork 发布条件修正（2026-12-01）

- 二次复核 LVGL 样式编辑器时发现分组标题虽已生成翻译 key，但 JSX 实际仍输出英文；现改为渲染时调用统一翻译函数。补齐基础控件宽/高工具提示。
- LVGL 动作编辑器：动作名称、动作类别、动作属性名、动态 Action #n 标签、样式属性分组名及动作列表摘要接入外置语言包；动作 ID、属性 ID、目标对象和生成代码保持不变。
- LVGL 分组提示、样式定义错误信息、完整仿真器预览状态/提示和预览日志清空工具提示接入翻译；LVGL API 函数名、part/state 标识、构建日志与错误详情保留原文。
- 本批语言包累计 **2264 个 key**；JSON 解析有效，动态占位符按集合核验（允许翻译语序调整）。
- `.github/workflows/main.yml`：修正 Fork 推送时无条件尝试向上游 `eez-open/studio` 发布 Release 的配置。日志已确认失败点是 GitHub API 403（Fork token 无权创建上游 Release），不是编译失败；现在仅在上游仓库的 `v*` 标签构建时发布，Fork/普通分支仍执行构建但跳过发布。
- 本次提交将触发专用 Windows x64 工作流；本地没有 Windows 构建环境，故不声称本地安装包/EXE 已验证，改由该提交对应的 GitHub Actions 和 artifact 检查验收。

- 追加复核动作列表实际渲染路径，补齐 `Action` / `Action #n` 行标题的运行时翻译，避免仅翻译动作类别而漏掉事件动作列表本身的行标签。

- 定位并修复此前截图所指的事件处理器列表行：`flow/component.tsx` 现在将 `flow` / `action` 类型标签映射为“流程”/“动作”，LVGL 事件名和用户配置的动作标识仍保持原样。

- Windows x64 与 Build/release 的首次编译日志定位到本轮样式错误提示新增代码的 TS2345：`PropertyInfo.displayName` 可能是回调函数，不能直接作为字符串。已改用项目现有的 `getObjectPropertyDisplayName(this, propertyInfo)`，由它统一处理静态/动态名称并完成翻译；正在重新构建验证。

- 同一事件处理器属性面板的动态字段名也已核对：补入 `Handler type`（处理方式）和 `User data`（用户数据），事件 ID 和用户动作名仍不翻译。


## 第三阶段追加记录：调试监视面板与断点工具提示补齐（2026-12-02）

- `packages/project-editor/flow/debugger/WatchPanel.tsx`：将“编辑监视表达式”对话框标题、名称/值/类型列标题，以及表达式、全局变量、局部变量、控件输入分组标题接入 `translateProjectEditorLabel`。表达式内容、变量名、变量值和运行时类型仍保持原样。
- `packages/project-editor/flow/debugger/BreakpointsPanel.tsx`：将启用/禁用单个断点和全部断点的工具提示接入现有翻译机制，不改变断点 ID、组件标签或调试行为。
- `resources/locales/zh-CN.json`：新增 5 个 key（“监视表达式”及 4 条断点提示），累计 **2,271 个 key**；JSON 解析有效、重复 key 为 0。
- 本批只对上述两个调试面板做静态字符串定向扫描；尚未完成其余调试器及全仓 UI 的最终回扫。提交后由 Windows x64 Actions 验证 TypeScript 编译和安装包。


## 第三阶段追加记录：命令面板与调试运行状态文本补齐（2026-12-02）

- `packages/project-editor/project/ui/CommandPalette.tsx`：命令面板的保存/检查/构建、编辑/运行/调试、调试器单步操作、搜索、面板显示/隐藏、扩展和剪贴簿命令接入统一翻译。内置对象类型名和“新建/打开/显示”命令前缀使用占位符翻译；项目对象名称及用户内容不翻译。
- `packages/project-editor/project/ui/ExportedItemsDialog.tsx`：导出项目项对话框标题接入翻译。
- `packages/project-editor/flow/debugger/ActiveFlowsPanel.tsx`：补齐“显示已结束流程”选项。
- `packages/project-editor/flow/debugger/QueuePanel.tsx`：内存使用标题改为带占位符的翻译，数值和百分比保持动态原样。
- `resources/locales/zh-CN.json`：新增 27 个 key，累计 **2,298 个 key**；JSON 有效、重复 key 为 0、全部占位符集合一致。
- 本批仍为重点界面定向回扫；TypeScript/JSX 完整语法与打包结果以本提交的 Windows x64 Actions 为准。


## 第三阶段追加记录：新建项目向导提示与导入错误补齐（2026-12-02）

- `packages/project-editor/project/ui/Wizard.tsx`：补齐示例目录分类、项目向导标题、文件筛选器、覆盖确认按钮/提示、Git 未安装提示、仓库克隆/初始化/子模块进度及新建项目失败提示。目录路径、子模块名称、Git 方法/阶段和错误详情均通过占位符保留，不翻译项目内容或 Git 技术标识。
- `packages/home/instruments/import-dialog.tsx`：数据库描述读取失败时的界面提示接入翻译。
- `resources/locales/zh-CN.json`：新增 13 个 key，累计 **2,311 个 key**；JSON 有效、重复 key 为 0、全部占位符集合一致。
- 本批的 TypeScript/JSX 完整编译和 Windows 安装包由本提交对应的 Actions 验证；本地运行环境没有仓库工作树，未声称执行本地 npm build。
