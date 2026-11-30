# EEZ Studio 简体中文汉化进度审计

> 审计状态：第一阶段（全项目覆盖盘点）进行中  
> 审计分支：`chinese-i18n-integration`  
> 审计基准提交：`7f69217ad7d0cdcba081437da1b199054ff041ff`  
> 语言资源：`resources/locales/zh-CN.json`，1,385 个 key  
> 日期：2026-11-30

## 结论

目前不能认定软件已完成简体中文化。此前工作已覆盖 Flow、仪器窗口、部分项目编辑器、首页、设置、属性面板等多个区域，但仍存在成片未接入统一语言资源的功能模块。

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

> 本文件是持续更新的审计记录，不是完成声明。当前第一阶段仍在进行中。
