# ComfyUI-ColoredLight

<!-- 语言切换 | Language Switch -->
<div align="center">
  <a href="#中文">中文</a> | <a href="#english">English</a>
</div>

---

## 中文

ComfyUI彩色光源扩展，提供丰富的色板选择和渐变生成功能，支持纯色图像生成、预设渐变和自定义渐变编辑。

### 🌟 主要功能

#### 🔵 BB 色板 (ColoredLightNode)

**纯色图像生成**
- 支持多种颜色分类，包含100+种预设颜色
- **RGB基本色**：红、黄、绿、青、蓝、品红
- **灰度系列**：30个灰度级别，从纯白到纯黑
- **蜡笔系列**：12种柔和蜡笔色（橙色、桃色、黄色、浅绿、薄荷、浅蓝、浅紫、薰衣草、粉色、珊瑚、玫瑰、天空、淡紫）
- **浅色系列**：13种明亮浅色（橙色、桃色、黄色、绿色、翠绿、青绿、青色、蓝色、紫罗兰、紫色、品红、粉色、珊瑚）
- **纯净系列**：12种高饱和度纯色（红、橙、黄、青柠、绿、青绿、青、蓝、海军蓝、深紫、品红、粉、深红）
- **黑色系列**：12种深色（红、橙、橄榄、绿、森林、青绿、蓝、深蓝、海军蓝、紫、品红、深红）
- **较暗系列**：12种更深的暗色
- **淡色系列**：10种棕色系（米色、浅棕、中棕、深棕、更深棕、棕褐色、中棕褐、深棕褐、红棕）
- 可自定义图像尺寸（1-8192像素）

**渐变图像生成**
- 支持**线性渐变**和**径向渐变**两种类型
- 可自定义渐变角度（0-360度，仅线性渐变）
- **100+种预设渐变**，涵盖多个系列：
  - **绿色系列**：24种绿色渐变组合
  - **灰色系列**：12种灰度渐变（包括对角和径向）
  - **云彩系列**：10种柔和云彩渐变
  - **彩虹色系列**：24种彩虹渐变（包括线性、对角、径向）
  - **粉彩系列**：10种柔和粉彩渐变
  - **蓝色系列**：10种蓝色渐变
  - **紫色系列**：10种紫色渐变
  - **粉色系列**：10种粉色渐变
  - **红色系列**：7种红色渐变
  - **橙色系列**：10种橙色渐变
  - **中性色系列**：4种中性色渐变
- 支持CSS渐变字符串解析，自动识别渐变类型和角度

#### 🔵 BB 渐变编辑器 (GradientEditorNode)

**自定义渐变编辑**
- **可视化渐变编辑**：双击节点打开渐变编辑弹窗
- **线性渐变**：支持0-360度角度调整
- **径向渐变**：从中心向外的圆形渐变
- **渐变停止点编辑**：
  - 添加、删除、移动停止点
  - 自定义每个停止点的位置（0.0-1.0）
  - 自定义每个停止点的RGB颜色值
- **实时预览**：编辑过程中实时查看渐变效果
- **JSON格式支持**：渐变停止点数据以JSON格式存储和传输
- 可自定义图像尺寸（1-8192像素）

### 📥 安装方法

#### Git克隆（推荐）
```bash
cd ComfyUI/custom_nodes
git clone https://github.com/yourusername/ComfyUI-ColoredLight.git
```

#### 手动下载
1. 下载ZIP文件
2. 解压到 `ComfyUI/custom_nodes/ComfyUI-ColoredLight`
3. 重启ComfyUI

#### 依赖要求
- torch>=1.9.0
- numpy>=1.21.0
- scipy>=1.7.0

### 📝 使用说明

#### 如何使用色板节点生成纯色图像

1. **添加色板节点**：
   - 在工作流中添加 **🔵BB 色板** 节点
   - 设置图像宽度和高度（默认512x512）
   - 选择模式为 **solid**（纯色模式）
   - 在色板界面中选择您想要的颜色
   - 运行工作流即可生成纯色图像

2. **颜色选择技巧**：
   - **RGB基本色**：适合需要高饱和度纯色的场景
   - **灰度系列**：适合需要不同灰度级别的场景
   - **蜡笔系列**：适合需要柔和、低饱和度颜色的场景
   - **浅色系列**：适合需要明亮、清新颜色的场景
   - **纯净系列**：适合需要高饱和度纯色的场景
   - **黑色系列**：适合需要深色背景的场景
   - **淡色系列**：适合需要棕色系、自然色调的场景

#### 如何使用色板节点生成渐变图像

1. **添加色板节点**：
   - 在工作流中添加 **🔵BB 色板** 节点
   - 设置图像宽度和高度
   - 选择模式为 **gradient**（渐变模式）
   - 选择渐变类型：**linear**（线性）或 **radial**（径向）
   - 如果选择线性渐变，可设置渐变角度（0-360度）
   - 在渐变预设中选择您想要的渐变样式
   - 运行工作流即可生成渐变图像

2. **渐变类型选择**：
   - **线性渐变**：适合需要方向性渐变的场景，可调整角度
   - **径向渐变**：适合需要从中心向外扩散的渐变效果

3. **预设渐变系列**：
   - **绿色系列**：适合自然、清新风格的场景
   - **灰色系列**：适合需要灰度过渡的场景
   - **云彩系列**：适合需要柔和、梦幻效果的场景
   - **彩虹色系列**：适合需要多彩、活泼效果的场景
   - **粉彩系列**：适合需要柔和、温馨效果的场景
   - **蓝色系列**：适合需要冷色调的场景
   - **紫色系列**：适合需要神秘、优雅效果的场景
   - **粉色系列**：适合需要浪漫、甜美效果的场景
   - **红色系列**：适合需要热情、活力效果的场景
   - **橙色系列**：适合需要温暖、阳光效果的场景
   - **中性色系列**：适合需要自然、大地色调的场景

#### 如何使用渐变编辑器节点

1. **添加渐变编辑器节点**：
   - 在工作流中添加 **🔵BB 渐变编辑器** 节点
   - 设置图像宽度和高度
   - 选择渐变类型：**linear**（线性）或 **radial**（径向）
   - 如果选择线性渐变，可设置渐变角度（0-360度）
   - **双击节点**打开渐变编辑弹窗

2. **编辑渐变停止点**：
   - 在弹窗中点击渐变条添加新的停止点
   - 拖动停止点调整位置（0.0-1.0）
   - 点击停止点选择颜色（RGB值）
   - 右键点击停止点删除
   - 实时预览渐变效果

3. **渐变停止点JSON格式**：
   ```json
   [
     {"pos": 0.0, "color": [255, 0, 0]},
     {"pos": 0.5, "color": [255, 255, 0]},
     {"pos": 1.0, "color": [0, 0, 255]}
   ]
   ```
   - `pos`: 停止点位置（0.0-1.0）
   - `color`: RGB颜色值 [R, G, B]，范围0-255

4. **应用渐变**：
   - 编辑完成后点击弹窗中的 **应用** 按钮
   - 参数将自动同步到节点
   - 运行工作流生成渐变图像

### 💡 使用技巧

#### 纯色图像应用场景
- **背景生成**：快速生成纯色背景图像
- **遮罩创建**：生成特定颜色的遮罩图像
- **测试图像**：用于测试其他节点的纯色输入
- **色彩参考**：作为色彩参考和调色板使用

#### 渐变图像应用场景
- **背景生成**：创建美观的渐变背景
- **遮罩渐变**：生成渐变遮罩用于图像合成
- **色彩过渡**：创建平滑的色彩过渡效果
- **艺术效果**：用于艺术创作和设计

#### 渐变编辑技巧
- **多停止点**：使用多个停止点创建复杂的渐变效果
- **颜色搭配**：选择互补色或相似色创建和谐的渐变
- **位置控制**：精确控制停止点位置实现特定渐变效果
- **角度调整**：线性渐变中调整角度创建不同方向的渐变

### 🎨 节点分类

所有节点都位于 **🔵BB colored light** 分类下：
- 🔵BB 色板 (ColoredLightNode)
- 🔵BB 渐变编辑器 (GradientEditorNode)

### 📄 许可证

MIT许可证 - 查看 [LICENSE](LICENSE) 文件。

---

## English

ComfyUI Colored Light extension providing rich color palette selection and gradient generation features, supporting solid color image generation, preset gradients, and custom gradient editing.

### 🌟 Key Features

#### 🔵 BB Color Palette (ColoredLightNode)

**Solid Color Image Generation**
- Supports multiple color categories with 100+ preset colors
- **RGB Basic Colors**: Red, Yellow, Green, Cyan, Blue, Magenta
- **Gray Series**: 30 gray levels from pure white to pure black
- **Crayon Series**: 12 soft crayon colors
- **Light Series**: 13 bright light colors
- **Pure Series**: 12 high-saturation pure colors
- **Black Series**: 12 dark colors
- **Darker Series**: 12 darker colors
- **Tone Series**: 10 brown tones
- Customizable image size (1-8192 pixels)

**Gradient Image Generation**
- Supports **linear** and **radial** gradient types
- Customizable gradient angle (0-360 degrees, linear only)
- **100+ preset gradients** across multiple series:
  - Green series (24 gradients)
  - Gray series (12 gradients)
  - Cloud series (10 gradients)
  - Rainbow series (24 gradients)
  - Pastel series (10 gradients)
  - Blue series (10 gradients)
  - Purple series (10 gradients)
  - Pink series (10 gradients)
  - Red series (7 gradients)
  - Orange series (10 gradients)
  - Neutral series (4 gradients)
- Supports CSS gradient string parsing

#### 🔵 BB Gradient Editor (GradientEditorNode)

**Custom Gradient Editing**
- **Visual gradient editing**: Double-click node to open gradient editor popup
- **Linear gradient**: Supports 0-360 degree angle adjustment
- **Radial gradient**: Circular gradient from center outward
- **Gradient stop editing**:
  - Add, delete, move stops
  - Customize stop position (0.0-1.0)
  - Customize RGB color values for each stop
- **Real-time preview**: View gradient effects in real-time while editing
- **JSON format support**: Gradient stop data stored and transmitted in JSON format
- Customizable image size (1-8192 pixels)

### 📥 Installation

#### Git Clone (Recommended)
```bash
cd ComfyUI/custom_nodes
git clone https://github.com/yourusername/ComfyUI-ColoredLight.git
```

#### Manual Download
1. Download ZIP file
2. Extract to `ComfyUI/custom_nodes/ComfyUI-ColoredLight`
3. Restart ComfyUI

#### Dependencies
- torch>=1.9.0
- numpy>=1.21.0
- scipy>=1.7.0

### 📝 Usage

#### How to Use Color Palette Node for Solid Colors

1. **Add Color Palette Node**:
   - Add **🔵BB Color Palette** node to workflow
   - Set image width and height (default 512x512)
   - Select mode as **solid**
   - Choose desired color from palette interface
   - Run workflow to generate solid color image

#### How to Use Color Palette Node for Gradients

1. **Add Color Palette Node**:
   - Add **🔵BB Color Palette** node to workflow
   - Set image width and height
   - Select mode as **gradient**
   - Choose gradient type: **linear** or **radial**
   - If linear, set gradient angle (0-360 degrees)
   - Select desired gradient preset
   - Run workflow to generate gradient image

#### How to Use Gradient Editor Node

1. **Add Gradient Editor Node**:
   - Add **🔵BB Gradient Editor** node to workflow
   - Set image width and height
   - Choose gradient type: **linear** or **radial**
   - If linear, set gradient angle (0-360 degrees)
   - **Double-click node** to open gradient editor popup

2. **Edit Gradient Stops**:
   - Click on gradient bar to add new stops
   - Drag stops to adjust position (0.0-1.0)
   - Click stop to select color (RGB values)
   - Right-click stop to delete
   - Real-time preview of gradient effect

3. **Gradient Stop JSON Format**:
   ```json
   [
     {"pos": 0.0, "color": [255, 0, 0]},
     {"pos": 0.5, "color": [255, 255, 0]},
     {"pos": 1.0, "color": [0, 0, 255]}
   ]
   ```

4. **Apply Gradient**:
   - Click **Apply** button in popup after editing
   - Parameters automatically sync to node
   - Run workflow to generate gradient image

### 💡 Tips

#### Solid Color Applications
- Background generation
- Mask creation
- Test images
- Color reference

#### Gradient Applications
- Background generation
- Gradient masks for image composition
- Color transitions
- Artistic effects

#### Gradient Editing Tips
- Use multiple stops for complex gradients
- Choose complementary or similar colors
- Precise position control for specific effects
- Adjust angle for different gradient directions

### 🎨 Node Categories

All nodes are under **🔵BB colored light** category:
- 🔵BB Color Palette (ColoredLightNode)
- 🔵BB Gradient Editor (GradientEditorNode)

### 📄 License

MIT License - See [LICENSE](LICENSE) file.

---

<div align="center">

**If this project helps you, please give it a Star!**

</div>
