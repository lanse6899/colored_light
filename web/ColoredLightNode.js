import { app } from "../../scripts/app.js";

/*
 * ColoredLightNode.js - 彩色光源节点
 * 
 * 提供简单的颜色选择功能，点击按钮输出对应颜色的纯色图像
 */

class ColoredLightNodeWidget {
    constructor(node, options = {}) {
        // 保存节点引用
        if (!node) {
            this.node = { widgets: [], id: "unknown" };
        } else {
            this.node = node;
        }
        
        // 保存选项
        this.options = Object.assign({
            addToNode: true
        }, options);
        
        // 查找selected_color widget（隐藏的）
        this.selectedColorWidget = null;
        if (node && node.widgets && Array.isArray(node.widgets)) {
            this.selectedColorWidget = node.widgets.find(w => w.name === 'selected_color');
        }
        
        // 查找mode widget
        this.modeWidget = null;
        if (node && node.widgets && Array.isArray(node.widgets)) {
            this.modeWidget = node.widgets.find(w => w.name === 'mode');
        }
        
        // 查找渐变相关widgets
        this.gradientTypeWidget = null;
        this.gradientAngleWidget = null;
        if (node && node.widgets && Array.isArray(node.widgets)) {
            this.gradientTypeWidget = node.widgets.find(w => w.name === 'gradient_type');
            this.gradientAngleWidget = node.widgets.find(w => w.name === 'gradient_angle');
        }
        
        // 当前模式（solid或gradient）
        this.currentMode = 'solid';
        if (this.modeWidget && this.modeWidget.value) {
            this.currentMode = this.modeWidget.value.toLowerCase();
        }
        
        // 当前选中的颜色或渐变
        this.currentColor = 'RED';
        if (this.selectedColorWidget && this.selectedColorWidget.value) {
            this.currentColor = this.selectedColorWidget.value.toUpperCase();
        }
        
        // 渐变类型和角度状态（用于预设渐变的角度调整）
        this.gradientSettings = {
            type: 'linear',
            angle: 0
        };
        
        // 从widgets读取渐变设置（如果存在）
        if (this.gradientTypeWidget && this.gradientTypeWidget.value) {
            this.gradientSettings.type = this.gradientTypeWidget.value;
        }
        if (this.gradientAngleWidget && this.gradientAngleWidget.value !== undefined) {
            this.gradientSettings.angle = parseFloat(this.gradientAngleWidget.value) || 0;
        }
        
        try {
            this.createWidget();
        } catch (error) {
            console.error("💡 颜色选择器初始化错误", error);
        }
    }
    
    createWidget() {
        // 创建容器
        this.container = document.createElement('div');
        this.container.id = `colored-light-selector-${this.node.id || Date.now()}`;
        this.container.style.cssText = `
            width: 100%; 
            min-height: 350px; 
            background: #2a2a2a; 
            border: 1px solid #555; 
            border-radius: 4px; 
            padding: 10px; 
            box-sizing: border-box;
            position: relative;
            display: flex;
            flex-direction: column;
            align-items: flex-start;
        `;
        
        // 创建模式切换按钮
        this.createModeSelector();
        
        // 创建颜色按钮容器（垂直布局）
        this.colorButtonsContainer = document.createElement('div');
        this.colorButtonsContainer.style.cssText = `
            width: 100%;
            display: flex;
            flex-direction: column;
            align-items: flex-start;
        `;
        
        this.container.appendChild(this.colorButtonsContainer);
        
        // 根据模式创建按钮
        if (this.currentMode === 'gradient') {
            this.createGradientControls();
            this.createGradientButtons();
        } else {
            this.createColorButtons();
        }
        
        // 添加到ComfyUI节点
        try {
            // 仅当选项指定时才添加到节点
            if (this.options.addToNode) {
                if (!this.node || !this.node.addDOMWidget) {
                    return;
                }
                
                this.node.addDOMWidget('color_selector', 'div', this.container);
            }
        } catch (error) {
            console.error("💡 DOM widget 添加失败", error);
        }
    }
    
    createColorButtons() {
        // 定义颜色分类（参考Photoshop色板实际分类）
        const colorCategories = [
            {
                name: 'RGB',
                colors: [
                    { id: 'RGB_RED', color: '#ff0000', rgb: [255, 0, 0] },
                    { id: 'RGB_YELLOW', color: '#ffff00', rgb: [255, 255, 0] },
                    { id: 'RGB_GREEN', color: '#00ff00', rgb: [0, 255, 0] },
                    { id: 'RGB_CYAN', color: '#00ffff', rgb: [0, 255, 255] },
                    { id: 'RGB_BLUE', color: '#0000ff', rgb: [0, 0, 255] },
                    { id: 'RGB_MAGENTA', color: '#ff00ff', rgb: [255, 0, 255] }
                ]
            },
            {
                name: '灰度',
                colors: [
                    // 第一行15个：从白色到深灰色
                    { id: 'GRAY_WHITE', color: '#ffffff', rgb: [255, 255, 255] },
                    { id: 'GRAY_240', color: '#f0f0f0', rgb: [240, 240, 240] },
                    { id: 'GRAY_225', color: '#e1e1e1', rgb: [225, 225, 225] },
                    { id: 'GRAY_210', color: '#d2d2d2', rgb: [210, 210, 210] },
                    { id: 'GRAY_195', color: '#c3c3c3', rgb: [195, 195, 195] },
                    { id: 'GRAY_180', color: '#b4b4b4', rgb: [180, 180, 180] },
                    { id: 'GRAY_165', color: '#a5a5a5', rgb: [165, 165, 165] },
                    { id: 'GRAY_150', color: '#969696', rgb: [150, 150, 150] },
                    { id: 'GRAY_135', color: '#878787', rgb: [135, 135, 135] },
                    { id: 'GRAY_120', color: '#787878', rgb: [120, 120, 120] },
                    { id: 'GRAY_105', color: '#696969', rgb: [105, 105, 105] },
                    { id: 'GRAY_90', color: '#5a5a5a', rgb: [90, 90, 90] },
                    { id: 'GRAY_75', color: '#4b4b4b', rgb: [75, 75, 75] },
                    { id: 'GRAY_60', color: '#3c3c3c', rgb: [60, 60, 60] },
                    { id: 'GRAY_45', color: '#2d2d2d', rgb: [45, 45, 45] },
                    // 第二行15个：从深灰色到黑色（最后11个是纯黑色）
                    { id: 'GRAY_30', color: '#1e1e1e', rgb: [30, 30, 30] },
                    { id: 'GRAY_20', color: '#141414', rgb: [20, 20, 20] },
                    { id: 'GRAY_10', color: '#0a0a0a', rgb: [10, 10, 10] },
                    { id: 'GRAY_BLACK', color: '#000000', rgb: [0, 0, 0] },
                    { id: 'GRAY_BLACK_2', color: '#000000', rgb: [0, 0, 0] },
                    { id: 'GRAY_BLACK_3', color: '#000000', rgb: [0, 0, 0] },
                    { id: 'GRAY_BLACK_4', color: '#000000', rgb: [0, 0, 0] },
                    { id: 'GRAY_BLACK_5', color: '#000000', rgb: [0, 0, 0] },
                    { id: 'GRAY_BLACK_6', color: '#000000', rgb: [0, 0, 0] },
                    { id: 'GRAY_BLACK_7', color: '#000000', rgb: [0, 0, 0] },
                    { id: 'GRAY_BLACK_8', color: '#000000', rgb: [0, 0, 0] },
                    { id: 'GRAY_BLACK_9', color: '#000000', rgb: [0, 0, 0] },
                    { id: 'GRAY_BLACK_10', color: '#000000', rgb: [0, 0, 0] },
                    { id: 'GRAY_BLACK_11', color: '#000000', rgb: [0, 0, 0] },
                    { id: 'GRAY_BLACK_12', color: '#000000', rgb: [0, 0, 0] }
                ]
            },
            {
                name: '蜡笔',
                colors: [
                    { id: 'CRAYON_ORANGE', color: '#ffb366', rgb: [255, 179, 102] },
                    { id: 'CRAYON_PEACH', color: '#ffcc99', rgb: [255, 204, 153] },
                    { id: 'CRAYON_YELLOW', color: '#ffff99', rgb: [255, 255, 153] },
                    { id: 'CRAYON_LIGHT_GREEN', color: '#ccff99', rgb: [204, 255, 153] },
                    { id: 'CRAYON_MINT', color: '#99ffcc', rgb: [153, 255, 204] },
                    { id: 'CRAYON_LIGHT_BLUE', color: '#99ccff', rgb: [153, 204, 255] },
                    { id: 'CRAYON_LIGHT_PURPLE', color: '#cc99ff', rgb: [204, 153, 255] },
                    { id: 'CRAYON_LAVENDER', color: '#e6ccff', rgb: [230, 204, 255] },
                    { id: 'CRAYON_PINK', color: '#ffccff', rgb: [255, 204, 255] },
                    { id: 'CRAYON_CORAL', color: '#ff9999', rgb: [255, 153, 153] },
                    { id: 'CRAYON_ROSE', color: '#ffb3d9', rgb: [255, 179, 217] },
                    { id: 'CRAYON_SKY', color: '#b3e6ff', rgb: [179, 230, 255] },
                    { id: 'CRAYON_LILAC', color: '#d9b3ff', rgb: [217, 179, 255] }
                ]
            },
            {
                name: '浅色',
                colors: [
                    { id: 'LIGHT_ORANGE', color: '#ff9933', rgb: [255, 153, 51] },
                    { id: 'LIGHT_PEACH', color: '#ffcc66', rgb: [255, 204, 102] },
                    { id: 'LIGHT_YELLOW', color: '#ffff66', rgb: [255, 255, 102] },
                    { id: 'LIGHT_GREEN', color: '#99ff66', rgb: [153, 255, 102] },
                    { id: 'LIGHT_EMERALD', color: '#66ff99', rgb: [102, 255, 153] },
                    { id: 'LIGHT_TEAL', color: '#66ffcc', rgb: [102, 255, 204] },
                    { id: 'LIGHT_CYAN', color: '#66ccff', rgb: [102, 204, 255] },
                    { id: 'LIGHT_BLUE', color: '#6699ff', rgb: [102, 153, 255] },
                    { id: 'LIGHT_VIOLET', color: '#9966ff', rgb: [153, 102, 255] },
                    { id: 'LIGHT_PURPLE', color: '#cc66ff', rgb: [204, 102, 255] },
                    { id: 'LIGHT_MAGENTA', color: '#ff66ff', rgb: [255, 102, 255] },
                    { id: 'LIGHT_PINK', color: '#ff99cc', rgb: [255, 153, 204] },
                    { id: 'LIGHT_CORAL', color: '#ff6666', rgb: [255, 102, 102] }
                ]
            },
            {
                name: '纯净',
                colors: [
                    { id: 'PURE_RED', color: '#ff0000', rgb: [255, 0, 0] },
                    { id: 'PURE_ORANGE', color: '#ff6600', rgb: [255, 102, 0] },
                    { id: 'PURE_YELLOW', color: '#ffff00', rgb: [255, 255, 0] },
                    { id: 'PURE_LIME', color: '#99ff00', rgb: [153, 255, 0] },
                    { id: 'PURE_GREEN', color: '#00ff00', rgb: [0, 255, 0] },
                    { id: 'PURE_TEAL', color: '#00ff99', rgb: [0, 255, 153] },
                    { id: 'PURE_CYAN', color: '#00ffff', rgb: [0, 255, 255] },
                    { id: 'PURE_BLUE', color: '#0066ff', rgb: [0, 102, 255] },
                    { id: 'PURE_NAVY', color: '#0033cc', rgb: [0, 51, 204] },
                    { id: 'PURE_DARK_PURPLE', color: '#6600cc', rgb: [102, 0, 204] },
                    { id: 'PURE_MAGENTA', color: '#ff00ff', rgb: [255, 0, 255] },
                    { id: 'PURE_PINK', color: '#ff0099', rgb: [255, 0, 153] },
                    { id: 'PURE_CRIMSON', color: '#ff0033', rgb: [255, 0, 51] }
                ]
            },
            {
                name: '黑色',
                colors: [
                    { id: 'BLACK_RED', color: '#990000', rgb: [153, 0, 0] },
                    { id: 'BLACK_ORANGE', color: '#cc6600', rgb: [204, 102, 0] },
                    { id: 'BLACK_OLIVE', color: '#666600', rgb: [102, 102, 0] },
                    { id: 'BLACK_GREEN', color: '#006600', rgb: [0, 102, 0] },
                    { id: 'BLACK_FOREST', color: '#003300', rgb: [0, 51, 0] },
                    { id: 'BLACK_TEAL', color: '#006666', rgb: [0, 102, 102] },
                    { id: 'BLACK_BLUE', color: '#003366', rgb: [0, 51, 102] },
                    { id: 'BLACK_DARK_BLUE', color: '#000033', rgb: [0, 0, 51] },
                    { id: 'BLACK_NAVY', color: '#000066', rgb: [0, 0, 102] },
                    { id: 'BLACK_PURPLE', color: '#330066', rgb: [51, 0, 102] },
                    { id: 'BLACK_MAGENTA', color: '#660033', rgb: [102, 0, 51] },
                    { id: 'BLACK_CRIMSON', color: '#660000', rgb: [102, 0, 0] }
                ]
            },
            {
                name: '较暗',
                colors: [
                    { id: 'DARKER_RED', color: '#660000', rgb: [102, 0, 0] },
                    { id: 'DARKER_BROWN', color: '#663300', rgb: [102, 51, 0] },
                    { id: 'DARKER_OLIVE', color: '#333300', rgb: [51, 51, 0] },
                    { id: 'DARKER_GREEN', color: '#003300', rgb: [0, 51, 0] },
                    { id: 'DARKER_FOREST', color: '#001a00', rgb: [0, 26, 0] },
                    { id: 'DARKER_TEAL', color: '#003333', rgb: [0, 51, 51] },
                    { id: 'DARKER_BLUE', color: '#001a33', rgb: [0, 26, 51] },
                    { id: 'DARKER_DARK_BLUE', color: '#00001a', rgb: [0, 0, 26] },
                    { id: 'DARKER_NAVY', color: '#000033', rgb: [0, 0, 51] },
                    { id: 'DARKER_PURPLE', color: '#1a0033', rgb: [26, 0, 51] },
                    { id: 'DARKER_MAGENTA', color: '#33001a', rgb: [51, 0, 26] },
                    { id: 'DARKER_CRIMSON', color: '#330000', rgb: [51, 0, 0] }
                ]
            },
            {
                name: '淡色',
                colors: [
                    { id: 'TONE_BEIGE', color: '#f5f5dc', rgb: [245, 245, 220] },
                    { id: 'TONE_LIGHT_BROWN', color: '#d2b48c', rgb: [210, 180, 140] },
                    { id: 'TONE_MEDIUM_BROWN', color: '#a0522d', rgb: [160, 82, 45] },
                    { id: 'TONE_DARK_BROWN', color: '#654321', rgb: [101, 67, 33] },
                    { id: 'TONE_DARKER_BROWN', color: '#3d2817', rgb: [61, 40, 23] },
                    { id: 'TONE_TAN', color: '#d2b48c', rgb: [210, 180, 140] },
                    { id: 'TONE_MEDIUM_TAN', color: '#cd853f', rgb: [205, 133, 63] },
                    { id: 'TONE_DARK_TAN', color: '#8b6914', rgb: [139, 105, 20] },
                    { id: 'TONE_REDDISH_BROWN', color: '#8b4513', rgb: [139, 69, 19] }
                ]
            }
        ];
        
        this.colorButtons = {};
        this.colorDataMap = {}; // 存储颜色数据映射
        
        // 创建分类容器
        colorCategories.forEach(category => {
            // 创建分类标题容器
            const categoryHeader = document.createElement('div');
            categoryHeader.style.cssText = `
                display: flex;
                align-items: center;
                cursor: pointer;
                user-select: none;
                margin-top: 8px;
                margin-bottom: 4px;
                padding: 4px 0;
                width: 100%;
            `;
            
            // 创建箭头图标
            const arrowIcon = document.createElement('span');
            arrowIcon.textContent = '▼';
            arrowIcon.style.cssText = `
                font-size: 10px;
                color: #aaa;
                margin-right: 6px;
                transition: transform 0.2s ease;
                display: inline-block;
            `;
            
            // 创建分类标题文本
            const categoryTitle = document.createElement('span');
            categoryTitle.textContent = category.name;
            categoryTitle.style.cssText = `
                font-size: 11px;
                color: #888;
                flex: 1;
            `;
            
            categoryHeader.appendChild(arrowIcon);
            categoryHeader.appendChild(categoryTitle);
            this.colorButtonsContainer.appendChild(categoryHeader);
            
            // 创建颜色按钮网格容器
            const colorGrid = document.createElement('div');
            colorGrid.className = 'category-content';
            colorGrid.style.cssText = `
                display: grid;
                grid-template-columns: repeat(6, 1fr);
                gap: 4px;
                margin-bottom: 8px;
                overflow: hidden;
                transition: max-height 0.3s ease, opacity 0.3s ease, margin-bottom 0.3s ease;
                max-height: 0;
                opacity: 0;
            `;
            
            // 折叠/展开功能（默认折叠）
            let isExpanded = false;
            arrowIcon.style.transform = 'rotate(-90deg)';
            categoryHeader.addEventListener('click', () => {
                isExpanded = !isExpanded;
                if (isExpanded) {
                    colorGrid.style.maxHeight = '1000px';
                    colorGrid.style.opacity = '1';
                    colorGrid.style.marginBottom = '8px';
                    arrowIcon.style.transform = 'rotate(0deg)';
                } else {
                    colorGrid.style.maxHeight = '0';
                    colorGrid.style.opacity = '0';
                    colorGrid.style.marginBottom = '0';
                    arrowIcon.style.transform = 'rotate(-90deg)';
                }
            });
            
            // 创建每个颜色的按钮
            category.colors.forEach(colorData => {
                // 保存颜色数据
                this.colorDataMap[colorData.id] = colorData.rgb;
                
                const button = document.createElement('button');
                button.style.cssText = `
                    width: 20px;
                    height: 20px;
                    border: 1px solid #444;
                    cursor: pointer;
                    border-radius: 2px;
                    transition: all 0.2s ease;
                    background: ${colorData.color};
                    padding: 0;
                `;
                
                button.addEventListener('mouseenter', () => {
                    if (!button.classList.contains('active')) {
                        button.style.transform = 'scale(1.1)';
                        button.style.borderColor = '#4ecdc4';
                    }
                });
                
                button.addEventListener('mouseleave', () => {
                    if (!button.classList.contains('active')) {
                        button.style.transform = 'scale(1)';
                        button.style.borderColor = '#444';
                    }
                });
                
                button.addEventListener('click', () => {
                    this.selectColor(colorData.id);
                });
                
                this.colorButtons[colorData.id] = button;
                colorGrid.appendChild(button);
            });
            
            this.colorButtonsContainer.appendChild(colorGrid);
        });
        
        // 更新按钮状态
        this.updateColorButtons();
    }
    
    selectColor(colorId) {
        // 更新当前颜色
        this.currentColor = colorId;
        
        // 更新按钮状态
        this.updateColorButtons();
        
        // 更新widget值（隐藏的widget）
        if (this.selectedColorWidget) {
            this.selectedColorWidget.value = colorId;
            if (this.selectedColorWidget.callback) {
                this.selectedColorWidget.callback(colorId);
            }
        }
        
        // 触发节点更新
        const node = this.node;
        if (node) {
            // 强制刷新画布
            if (node.graph) {
                node.graph.setDirtyCanvas(true, true);
            }
            
            // 通知节点改变大小以触发重绘
            if (typeof node.onResize === 'function') {
                node.onResize();
            }
        }
    }
    
    updateColorButtons() {
        const currentColor = this.currentColor;
        
        Object.values(this.colorButtons).forEach(button => {
            button.classList.remove('active');
            button.style.boxShadow = 'none';
            button.style.transform = 'scale(1)';
        });
        
        if (this.colorButtons[currentColor]) {
            const activeButton = this.colorButtons[currentColor];
            activeButton.classList.add('active');
            activeButton.style.boxShadow = '0 0 12px rgba(78, 205, 196, 0.5)';
            activeButton.style.transform = 'scale(1.05)';
        }
    }
    
    createModeSelector() {
        // 创建模式选择器
        const modeSelector = document.createElement('div');
        modeSelector.style.cssText = `
            width: 100%;
            display: flex;
            gap: 8px;
            margin-bottom: 12px;
            padding-bottom: 8px;
            border-bottom: 1px solid #555;
        `;
        
        const solidBtn = document.createElement('button');
        solidBtn.textContent = '纯色';
        solidBtn.style.cssText = `
            flex: 1;
            padding: 6px 12px;
            background: ${this.currentMode === 'solid' ? '#4a4a4a' : '#2a2a2a'};
            border: 1px solid #555;
            border-radius: 4px;
            color: #fff;
            cursor: pointer;
            font-size: 12px;
        `;
        
        const gradientBtn = document.createElement('button');
        gradientBtn.textContent = '渐变';
        gradientBtn.style.cssText = `
            flex: 1;
            padding: 6px 12px;
            background: ${this.currentMode === 'gradient' ? '#4a4a4a' : '#2a2a2a'};
            border: 1px solid #555;
            border-radius: 4px;
            color: #fff;
            cursor: pointer;
            font-size: 12px;
        `;
        
        solidBtn.addEventListener('click', () => {
            this.switchMode('solid');
        });
        
        gradientBtn.addEventListener('click', () => {
            this.switchMode('gradient');
        });
        
        modeSelector.appendChild(solidBtn);
        modeSelector.appendChild(gradientBtn);
        this.container.insertBefore(modeSelector, this.colorButtonsContainer);
        
        this.modeButtons = {
            solid: solidBtn,
            gradient: gradientBtn
        };
    }
    
    switchMode(mode) {
        this.currentMode = mode;
        
        // 更新模式按钮样式
        this.modeButtons.solid.style.background = mode === 'solid' ? '#4a4a4a' : '#2a2a2a';
        this.modeButtons.gradient.style.background = mode === 'gradient' ? '#4a4a4a' : '#2a2a2a';
        
        // 更新mode widget
        if (this.modeWidget) {
            this.modeWidget.value = mode;
            if (this.modeWidget.callback) {
                this.modeWidget.callback(mode);
            }
        }
        
        // 清空容器并重新创建按钮
        this.colorButtonsContainer.innerHTML = '';
        if (mode === 'gradient') {
            this.createGradientControls();
            this.createGradientButtons();
        } else {
            this.createColorButtons();
        }
        
        // 触发节点更新
        const node = this.node;
        if (node) {
            if (node.graph) {
                node.graph.setDirtyCanvas(true, true);
            }
            if (typeof node.onResize === 'function') {
                node.onResize();
            }
        }
    }
    
    createGradientButtons() {
        // 定义渐变预设分类（参考Photoshop渐变预设）
        const gradientCategories = [
            {
                name: '绿色',
                gradients: [
                    { id: 'GRAD_GREEN_1', preview: 'linear-gradient(to right, #00ff00, #00ffff)' },
                    { id: 'GRAD_GREEN_2', preview: 'linear-gradient(to right, #00ff00, #66ff99)' },
                    { id: 'GRAD_GREEN_3', preview: 'linear-gradient(to right, #00ff00, #99ffcc)' },
                    { id: 'GRAD_GREEN_4', preview: 'linear-gradient(to right, #00ff00, #ccffff)' },
                    { id: 'GRAD_GREEN_5', preview: 'linear-gradient(to right, #00ff00, #ffffff)' },
                    { id: 'GRAD_GREEN_6', preview: 'linear-gradient(to right, #00ff00, #66ff66)' },
                    { id: 'GRAD_GREEN_7', preview: 'linear-gradient(to right, #00ff00, #33ff99)' },
                    { id: 'GRAD_GREEN_8', preview: 'linear-gradient(to right, #00ff00, #00ffcc)' },
                    { id: 'GRAD_GREEN_9', preview: 'linear-gradient(to right, #00ff00, #00ccff)' },
                    { id: 'GRAD_GREEN_10', preview: 'linear-gradient(to right, #00ff00, #0099ff)' },
                    { id: 'GRAD_GREEN_11', preview: 'linear-gradient(to right, #00ff00, #0066ff)' },
                    { id: 'GRAD_GREEN_12', preview: 'linear-gradient(to right, #00ff00, #0033ff)' },
                    { id: 'GRAD_GREEN_13', preview: 'linear-gradient(to right, #66ff00, #00ffff)' },
                    { id: 'GRAD_GREEN_14', preview: 'linear-gradient(to right, #99ff00, #00ffff)' },
                    { id: 'GRAD_GREEN_15', preview: 'linear-gradient(to right, #ccff00, #00ffff)' },
                    { id: 'GRAD_GREEN_16', preview: 'linear-gradient(to right, #ffff00, #00ffff)' },
                    { id: 'GRAD_GREEN_17', preview: 'linear-gradient(to right, #00ff66, #00ffff)' },
                    { id: 'GRAD_GREEN_18', preview: 'linear-gradient(to right, #00ff99, #00ffff)' },
                    { id: 'GRAD_GREEN_19', preview: 'linear-gradient(to right, #00ffcc, #00ffff)' },
                    { id: 'GRAD_GREEN_20', preview: 'linear-gradient(to right, #00ccff, #00ffff)' },
                    { id: 'GRAD_GREEN_21', preview: 'linear-gradient(to right, #0099ff, #00ffff)' },
                    { id: 'GRAD_GREEN_22', preview: 'linear-gradient(to right, #0066ff, #00ffff)' },
                    { id: 'GRAD_GREEN_23', preview: 'linear-gradient(to right, #0033ff, #00ffff)' },
                    { id: 'GRAD_GREEN_24', preview: 'linear-gradient(to right, #0000ff, #00ffff)' }
                ]
            },
            {
                name: '灰色',
                gradients: [
                    { id: 'GRAD_GRAY_1', preview: 'linear-gradient(to right, #000000, #ffffff)' },
                    { id: 'GRAD_GRAY_2', preview: 'linear-gradient(to right, #ffffff, #000000)' },
                    { id: 'GRAD_GRAY_3', preview: 'linear-gradient(to right, #000000, #808080)' },
                    { id: 'GRAD_GRAY_4', preview: 'linear-gradient(to right, #808080, #ffffff)' },
                    { id: 'GRAD_GRAY_5', preview: 'linear-gradient(to right, #333333, #cccccc)' },
                    { id: 'GRAD_GRAY_6', preview: 'linear-gradient(to right, #666666, #ffffff)' },
                    { id: 'GRAD_GRAY_7', preview: 'linear-gradient(to right, #000000, #666666)' },
                    { id: 'GRAD_GRAY_8', preview: 'linear-gradient(to right, #999999, #ffffff)' },
                    { id: 'GRAD_GRAY_9', preview: 'linear-gradient(45deg, #000000, #ffffff)' },
                    { id: 'GRAD_GRAY_10', preview: 'linear-gradient(45deg, #ffffff, #000000)' },
                    { id: 'GRAD_GRAY_11', preview: 'radial-gradient(circle, #000000, #ffffff)' },
                    { id: 'GRAD_GRAY_12', preview: 'radial-gradient(circle, #ffffff, #000000)' }
                ]
            },
            {
                name: '云彩',
                gradients: [
                    { id: 'GRAD_CLOUD_1', preview: 'linear-gradient(to right, #ffffff, #e6f2ff)' },
                    { id: 'GRAD_CLOUD_2', preview: 'linear-gradient(to right, #ffffff, #cce6ff)' },
                    { id: 'GRAD_CLOUD_3', preview: 'linear-gradient(to right, #ffffff, #b3d9ff)' },
                    { id: 'GRAD_CLOUD_4', preview: 'linear-gradient(to right, #f0f8ff, #d6e9ff)' },
                    { id: 'GRAD_CLOUD_5', preview: 'linear-gradient(to right, #e6f3ff, #cce6ff)' },
                    { id: 'GRAD_CLOUD_6', preview: 'linear-gradient(to right, #f5f5f5, #e0e0e0)' },
                    { id: 'GRAD_CLOUD_7', preview: 'linear-gradient(to right, #ffffff, #f0f0f0)' },
                    { id: 'GRAD_CLOUD_8', preview: 'linear-gradient(to right, #fafafa, #e8e8e8)' },
                    { id: 'GRAD_CLOUD_9', preview: 'radial-gradient(circle, #ffffff, #e6f2ff)' },
                    { id: 'GRAD_CLOUD_10', preview: 'radial-gradient(circle, #ffffff, #cce6ff)' }
                ]
            },
            {
                name: '彩虹色',
                gradients: [
                    { id: 'GRAD_RAINBOW_1', preview: 'linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #8000ff, #ff0000)' },
                    { id: 'GRAD_RAINBOW_2', preview: 'linear-gradient(to right, #ff0080, #ff00ff, #8000ff, #0000ff, #00ffff, #00ff00, #ffff00, #ff0000)' },
                    { id: 'GRAD_RAINBOW_3', preview: 'linear-gradient(to right, #ff0000, #ff8000, #ffff00, #80ff00, #00ff00, #00ff80, #00ffff, #0080ff, #0000ff, #8000ff, #ff00ff, #ff0080)' },
                    { id: 'GRAD_RAINBOW_4', preview: 'linear-gradient(to right, #ff0066, #ff00cc, #cc00ff, #6600ff, #0000ff, #0066ff, #00ccff, #00ffcc, #00ff66, #66ff00, #ccff00, #ffcc00, #ff6600)' },
                    { id: 'GRAD_RAINBOW_5', preview: 'linear-gradient(45deg, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #8000ff)' },
                    { id: 'GRAD_RAINBOW_6', preview: 'linear-gradient(45deg, #ff0080, #ff00ff, #8000ff, #0000ff, #00ffff, #00ff00)' },
                    { id: 'GRAD_RAINBOW_7', preview: 'radial-gradient(circle, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #8000ff)' },
                    { id: 'GRAD_RAINBOW_8', preview: 'radial-gradient(circle, #ff0080, #ff00ff, #8000ff, #0000ff, #00ffff)' },
                    { id: 'GRAD_RAINBOW_9', preview: 'linear-gradient(to right, #ff99cc, #ff99ff, #cc99ff, #9999ff, #99ccff, #99ffff, #99ffcc, #99ff99, #ccff99, #ffff99, #ffcc99, #ff9999)' },
                    { id: 'GRAD_RAINBOW_10', preview: 'linear-gradient(to right, #ffb3d9, #ffb3ff, #d9b3ff, #b3b3ff, #b3d9ff, #b3ffff, #b3ffd9, #b3ffb3, #d9ffb3, #ffffb3, #ffd9b3, #ffb3b3)' },
                    { id: 'GRAD_RAINBOW_11', preview: 'linear-gradient(to right, #ff66cc, #ff66ff, #cc66ff, #6666ff, #66ccff, #66ffff, #66ffcc, #66ff66, #ccff66, #ffff66, #ffcc66, #ff6666)' },
                    { id: 'GRAD_RAINBOW_12', preview: 'linear-gradient(to right, #ff33cc, #ff33ff, #cc33ff, #6633ff, #33ccff, #33ffff, #33ffcc, #33ff33, #ccff33, #ffff33, #ffcc33, #ff3333)' },
                    { id: 'GRAD_RAINBOW_13', preview: 'linear-gradient(to right, #ff0099, #ff00ff, #cc00ff, #9900ff, #00ccff, #00ffff, #00ff99, #00ff00, #ccff00, #ffff00, #ffcc00, #ff9900)' },
                    { id: 'GRAD_RAINBOW_14', preview: 'linear-gradient(to right, #ff0066, #ff00ff, #cc00ff, #6600ff, #0066ff, #00ffff, #00ff66, #00ff00, #ccff00, #ffff00, #ffcc00, #ff6600)' },
                    { id: 'GRAD_RAINBOW_15', preview: 'linear-gradient(to right, #ff0033, #ff00ff, #cc00ff, #3300ff, #0033ff, #00ffff, #00ff33, #00ff00, #ccff00, #ffff00, #ffcc00, #ff3300)' },
                    { id: 'GRAD_RAINBOW_16', preview: 'linear-gradient(to right, #ff0000, #ff00ff, #cc00ff, #0000ff, #0000ff, #00ffff, #00ff00, #00ff00, #ccff00, #ffff00, #ffcc00, #ff0000)' },
                    { id: 'GRAD_RAINBOW_17', preview: 'linear-gradient(135deg, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #8000ff)' },
                    { id: 'GRAD_RAINBOW_18', preview: 'linear-gradient(135deg, #ff0080, #ff00ff, #8000ff, #0000ff, #00ffff, #00ff00)' },
                    { id: 'GRAD_RAINBOW_19', preview: 'radial-gradient(circle, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #8000ff, #ff0000)' },
                    { id: 'GRAD_RAINBOW_20', preview: 'radial-gradient(circle, #ff0080, #ff00ff, #8000ff, #0000ff, #00ffff, #00ff00, #ffff00)' },
                    { id: 'GRAD_RAINBOW_21', preview: 'linear-gradient(to right, #ffcccc, #ffccff, #ccccff, #ccccff, #ccffff, #ccffcc, #ccffcc, #ffffcc, #ffcccc)' },
                    { id: 'GRAD_RAINBOW_22', preview: 'linear-gradient(to right, #ffe6f2, #ffe6ff, #e6e6ff, #e6f2ff, #e6ffff, #e6ffe6, #f2ffe6, #ffffe6, #ffe6e6)' },
                    { id: 'GRAD_RAINBOW_23', preview: 'linear-gradient(to right, #ffb3d9, #ffb3ff, #b3b3ff, #b3d9ff, #b3ffff, #b3ffd9, #d9ffb3, #ffffb3, #ffd9b3, #ffb3b3)' },
                    { id: 'GRAD_RAINBOW_24', preview: 'linear-gradient(to right, #ff99cc, #ff99ff, #9999ff, #99ccff, #99ffff, #99ffcc, #ccff99, #ffff99, #ffcc99, #ff9999)' }
                ]
            },
            {
                name: '粉彩',
                gradients: [
                    { id: 'GRAD_PASTEL_1', preview: 'linear-gradient(to right, #ffcccc, #ffccff)' },
                    { id: 'GRAD_PASTEL_2', preview: 'linear-gradient(to right, #ffccff, #ccccff)' },
                    { id: 'GRAD_PASTEL_3', preview: 'linear-gradient(to right, #ccccff, #ccffff)' },
                    { id: 'GRAD_PASTEL_4', preview: 'linear-gradient(to right, #ccffff, #ccffcc)' },
                    { id: 'GRAD_PASTEL_5', preview: 'linear-gradient(to right, #ffcccc, #ffccff, #ccccff)' },
                    { id: 'GRAD_PASTEL_6', preview: 'linear-gradient(to right, #ffccff, #ccccff, #ccffff)' },
                    { id: 'GRAD_PASTEL_7', preview: 'linear-gradient(to right, #ffe6f2, #ffe6ff, #e6e6ff)' },
                    { id: 'GRAD_PASTEL_8', preview: 'linear-gradient(to right, #ffb3d9, #ffb3ff, #b3b3ff)' },
                    { id: 'GRAD_PASTEL_9', preview: 'radial-gradient(circle, #ffcccc, #ffccff)' },
                    { id: 'GRAD_PASTEL_10', preview: 'radial-gradient(circle, #ffccff, #ccccff)' }
                ]
            },
            {
                name: '蓝色',
                gradients: [
                    { id: 'GRAD_BLUE_1', preview: 'linear-gradient(to right, #0000ff, #00ffff)' },
                    { id: 'GRAD_BLUE_2', preview: 'linear-gradient(to right, #0000ff, #66ccff)' },
                    { id: 'GRAD_BLUE_3', preview: 'linear-gradient(to right, #0000ff, #99ccff)' },
                    { id: 'GRAD_BLUE_4', preview: 'linear-gradient(to right, #0000ff, #ccccff)' },
                    { id: 'GRAD_BLUE_5', preview: 'linear-gradient(to right, #0000ff, #ffffff)' },
                    { id: 'GRAD_BLUE_6', preview: 'linear-gradient(to right, #0066ff, #00ffff)' },
                    { id: 'GRAD_BLUE_7', preview: 'linear-gradient(to right, #0099ff, #00ffff)' },
                    { id: 'GRAD_BLUE_8', preview: 'linear-gradient(to right, #00ccff, #00ffff)' },
                    { id: 'GRAD_BLUE_9', preview: 'linear-gradient(to right, #3333ff, #00ffff)' },
                    { id: 'GRAD_BLUE_10', preview: 'linear-gradient(to right, #6666ff, #00ffff)' }
                ]
            },
            {
                name: '紫色',
                gradients: [
                    { id: 'GRAD_PURPLE_1', preview: 'linear-gradient(to right, #8000ff, #ff00ff)' },
                    { id: 'GRAD_PURPLE_2', preview: 'linear-gradient(to right, #8000ff, #ff80ff)' },
                    { id: 'GRAD_PURPLE_3', preview: 'linear-gradient(to right, #8000ff, #ffccff)' },
                    { id: 'GRAD_PURPLE_4', preview: 'linear-gradient(to right, #8000ff, #ffffff)' },
                    { id: 'GRAD_PURPLE_5', preview: 'linear-gradient(to right, #9900ff, #ff00ff)' },
                    { id: 'GRAD_PURPLE_6', preview: 'linear-gradient(to right, #aa00ff, #ff00ff)' },
                    { id: 'GRAD_PURPLE_7', preview: 'linear-gradient(to right, #bb00ff, #ff00ff)' },
                    { id: 'GRAD_PURPLE_8', preview: 'linear-gradient(to right, #cc00ff, #ff00ff)' },
                    { id: 'GRAD_PURPLE_9', preview: 'linear-gradient(to right, #6600ff, #ff00ff)' },
                    { id: 'GRAD_PURPLE_10', preview: 'linear-gradient(to right, #3300ff, #ff00ff)' }
                ]
            },
            {
                name: '粉色',
                gradients: [
                    { id: 'GRAD_PINK_1', preview: 'linear-gradient(to right, #ff00ff, #ffffff)' },
                    { id: 'GRAD_PINK_2', preview: 'linear-gradient(to right, #ff00ff, #ffccff)' },
                    { id: 'GRAD_PINK_3', preview: 'linear-gradient(to right, #ff00ff, #ff99ff)' },
                    { id: 'GRAD_PINK_4', preview: 'linear-gradient(to right, #ff00ff, #ff66ff)' },
                    { id: 'GRAD_PINK_5', preview: 'linear-gradient(to right, #ff0080, #ff00ff)' },
                    { id: 'GRAD_PINK_6', preview: 'linear-gradient(to right, #ff0099, #ff00ff)' },
                    { id: 'GRAD_PINK_7', preview: 'linear-gradient(to right, #ff00aa, #ff00ff)' },
                    { id: 'GRAD_PINK_8', preview: 'linear-gradient(to right, #ff00bb, #ff00ff)' },
                    { id: 'GRAD_PINK_9', preview: 'linear-gradient(to right, #ff00cc, #ff00ff)' },
                    { id: 'GRAD_PINK_10', preview: 'linear-gradient(to right, #ff00dd, #ff00ff)' }
                ]
            },
            {
                name: '红色',
                gradients: [
                    { id: 'GRAD_RED_1', preview: 'linear-gradient(to right, #ff0000, #ff8000)' },
                    { id: 'GRAD_RED_2', preview: 'linear-gradient(to right, #ff0000, #ff0080)' },
                    { id: 'GRAD_RED_3', preview: 'linear-gradient(to right, #ff0000, #ff00ff)' },
                    { id: 'GRAD_RED_4', preview: 'linear-gradient(to right, #ff0000, #ff6600)' },
                    { id: 'GRAD_RED_5', preview: 'linear-gradient(to right, #ff0000, #ff3300)' },
                    { id: 'GRAD_RED_6', preview: 'linear-gradient(to right, #cc0000, #ff0000)' },
                    { id: 'GRAD_RED_7', preview: 'linear-gradient(to right, #990000, #ff0000)' }
                ]
            },
            {
                name: '橙色',
                gradients: [
                    { id: 'GRAD_ORANGE_1', preview: 'linear-gradient(to right, #ff8000, #ffff00)' },
                    { id: 'GRAD_ORANGE_2', preview: 'linear-gradient(to right, #ff8000, #ffcc00)' },
                    { id: 'GRAD_ORANGE_3', preview: 'linear-gradient(to right, #ff8000, #ff9900)' },
                    { id: 'GRAD_ORANGE_4', preview: 'linear-gradient(to right, #ff8000, #ff6600)' },
                    { id: 'GRAD_ORANGE_5', preview: 'linear-gradient(to right, #ff8000, #ff3300)' },
                    { id: 'GRAD_ORANGE_6', preview: 'linear-gradient(to right, #ff8000, #ff0000)' },
                    { id: 'GRAD_ORANGE_7', preview: 'linear-gradient(to right, #ff8000, #ff0080)' },
                    { id: 'GRAD_ORANGE_8', preview: 'linear-gradient(to right, #ff8000, #ff00ff)' },
                    { id: 'GRAD_ORANGE_9', preview: 'linear-gradient(to right, #ff9900, #ffff00)' },
                    { id: 'GRAD_ORANGE_10', preview: 'linear-gradient(to right, #ffaa00, #ffff00)' }
                ]
            },
            {
                name: '中性色',
                gradients: [
                    { id: 'GRAD_NEUTRAL_1', preview: 'linear-gradient(to right, #f5f5dc, #d2b48c)' },
                    { id: 'GRAD_NEUTRAL_2', preview: 'linear-gradient(to right, #d2b48c, #a0522d)' },
                    { id: 'GRAD_NEUTRAL_3', preview: 'linear-gradient(to right, #a0522d, #654321)' },
                    { id: 'GRAD_NEUTRAL_4', preview: 'linear-gradient(to right, #654321, #3d2817)' }
                ]
            }
        ];
        
        this.gradientButtons = {};
        this.gradientDataMap = {};
        
        // 创建分类容器
        gradientCategories.forEach(category => {
            // 创建分类标题容器
            const categoryHeader = document.createElement('div');
            categoryHeader.style.cssText = `
                display: flex;
                align-items: center;
                cursor: pointer;
                user-select: none;
                margin-top: 8px;
                margin-bottom: 4px;
                padding: 4px 0;
                width: 100%;
            `;
            
            // 创建箭头图标
            const arrowIcon = document.createElement('span');
            arrowIcon.textContent = '▼';
            arrowIcon.style.cssText = `
                font-size: 10px;
                color: #aaa;
                margin-right: 6px;
                transition: transform 0.2s ease;
                display: inline-block;
            `;
            
            // 创建分类标题文本
            const categoryTitle = document.createElement('span');
            categoryTitle.textContent = category.name;
            categoryTitle.style.cssText = `
                font-size: 11px;
                color: #aaa;
                font-weight: bold;
                flex: 1;
            `;
            
            categoryHeader.appendChild(arrowIcon);
            categoryHeader.appendChild(categoryTitle);
            this.colorButtonsContainer.appendChild(categoryHeader);
            
            // 创建渐变按钮网格容器
            const gradientGrid = document.createElement('div');
            gradientGrid.className = 'category-content';
            gradientGrid.style.cssText = `
                display: grid;
                grid-template-columns: repeat(6, 1fr);
                gap: 4px;
                margin-bottom: 8px;
                width: 100%;
                overflow: hidden;
                transition: max-height 0.3s ease, opacity 0.3s ease, margin-bottom 0.3s ease;
                max-height: 0;
                opacity: 0;
            `;
            
            // 折叠/展开功能（默认折叠）
            let isExpanded = false;
            arrowIcon.style.transform = 'rotate(-90deg)';
            categoryHeader.addEventListener('click', () => {
                isExpanded = !isExpanded;
                if (isExpanded) {
                    gradientGrid.style.maxHeight = '1000px';
                    gradientGrid.style.opacity = '1';
                    gradientGrid.style.marginBottom = '8px';
                    arrowIcon.style.transform = 'rotate(0deg)';
                } else {
                    gradientGrid.style.maxHeight = '0';
                    gradientGrid.style.opacity = '0';
                    gradientGrid.style.marginBottom = '0';
                    arrowIcon.style.transform = 'rotate(-90deg)';
                }
            });
            
            category.gradients.forEach(gradientData => {
                // 存储渐变数据
                this.gradientDataMap[gradientData.id] = gradientData;
                
                const button = document.createElement('button');
                button.style.cssText = `
                    width: 20px;
                    height: 20px;
                    border: 1px solid #444;
                    cursor: pointer;
                    border-radius: 2px;
                    transition: all 0.2s ease;
                    background: ${gradientData.preview};
                    padding: 0;
                `;
                
                button.addEventListener('mouseenter', () => {
                    if (!button.classList.contains('active')) {
                        button.style.transform = 'scale(1.1)';
                        button.style.borderColor = '#666';
                    }
                });
                
                button.addEventListener('mouseleave', () => {
                    if (!button.classList.contains('active')) {
                        button.style.transform = 'scale(1)';
                        button.style.borderColor = '#444';
                    }
                });
                
                button.addEventListener('click', () => {
                    this.selectGradient(gradientData.id);
                });
                
                this.gradientButtons[gradientData.id] = button;
                gradientGrid.appendChild(button);
            });
            
            this.colorButtonsContainer.appendChild(gradientGrid);
        });
        
        // 更新按钮状态
        this.updateGradientButtons();
    }
    
    selectGradient(gradientId) {
        this.currentColor = gradientId;
        this.updateGradientButtons();
        
        if (this.selectedColorWidget) {
            this.selectedColorWidget.value = gradientId;
            if (this.selectedColorWidget.callback) {
                this.selectedColorWidget.callback(gradientId);
            }
        }
        
        // 更新渐变类型和角度widgets（使用当前渐变设置）
        if (this.gradientTypeWidget) {
            this.gradientTypeWidget.value = this.gradientSettings.type;
            if (this.gradientTypeWidget.callback) {
                this.gradientTypeWidget.callback(this.gradientSettings.type);
            }
        }
        if (this.gradientAngleWidget) {
            this.gradientAngleWidget.value = this.gradientSettings.angle;
            if (this.gradientAngleWidget.callback) {
                this.gradientAngleWidget.callback(this.gradientSettings.angle);
            }
        }
        
        const node = this.node;
        if (node) {
            node._selected_color = gradientId;
            if (node.graph) {
                node.graph.setDirtyCanvas(true, true);
            }
            if (typeof node.onResize === 'function') {
                node.onResize();
            }
        }
    }
    
    updateGradientButtons() {
        const currentGradient = this.currentColor;
        if (this.gradientButtons) {
            Object.values(this.gradientButtons).forEach(button => {
                button.classList.remove('active');
                button.style.boxShadow = 'none';
                button.style.transform = 'scale(1)';
                button.style.borderColor = '#444';
            });
            
            if (this.gradientButtons[currentGradient]) {
                const activeButton = this.gradientButtons[currentGradient];
                activeButton.classList.add('active');
                activeButton.style.boxShadow = '0 0 12px rgba(78, 205, 196, 0.5)';
                activeButton.style.transform = 'scale(1.05)';
                activeButton.style.borderColor = '#4ecdc4';
            }
        }
    }
    
    createGradientControls() {
        // 创建渐变控制面板
        const controlsPanel = document.createElement('div');
        controlsPanel.style.cssText = `
            width: 100%;
            margin-bottom: 12px;
            padding: 8px;
            background: #1e1e1e;
            border: 1px solid #444;
            border-radius: 4px;
        `;
        
        // 渐变类型选择
        const typeLabel = document.createElement('div');
        typeLabel.textContent = '渐变类型:';
        typeLabel.style.cssText = `
            font-size: 11px;
            color: #aaa;
            margin-bottom: 4px;
        `;
        controlsPanel.appendChild(typeLabel);
        
        const typeSelector = document.createElement('div');
        typeSelector.style.cssText = `
            display: flex;
            gap: 8px;
            margin-bottom: 12px;
        `;
        
        const linearBtn = document.createElement('button');
        linearBtn.textContent = '线性';
        linearBtn.style.cssText = `
            flex: 1;
            padding: 4px 8px;
            background: ${this.gradientSettings.type === 'linear' ? '#4a4a4a' : '#2a2a2a'};
            border: 1px solid #555;
            border-radius: 4px;
            color: #fff;
            cursor: pointer;
            font-size: 11px;
        `;
        
        const radialBtn = document.createElement('button');
        radialBtn.textContent = '径向';
        radialBtn.style.cssText = `
            flex: 1;
            padding: 4px 8px;
            background: ${this.gradientSettings.type === 'radial' ? '#4a4a4a' : '#2a2a2a'};
            border: 1px solid #555;
            border-radius: 4px;
            color: #fff;
            cursor: pointer;
            font-size: 11px;
        `;
        
        linearBtn.addEventListener('click', () => {
            this.gradientSettings.type = 'linear';
            linearBtn.style.background = '#4a4a4a';
            radialBtn.style.background = '#2a2a2a';
            angleContainer.style.display = 'block';
            this.updateGradientWidgets();
        });
        
        radialBtn.addEventListener('click', () => {
            this.gradientSettings.type = 'radial';
            radialBtn.style.background = '#4a4a4a';
            linearBtn.style.background = '#2a2a2a';
            angleContainer.style.display = 'none';
            this.updateGradientWidgets();
        });
        
        typeSelector.appendChild(linearBtn);
        typeSelector.appendChild(radialBtn);
        controlsPanel.appendChild(typeSelector);
        
        // 角度选择器（仅线性渐变）
        const angleContainer = document.createElement('div');
        angleContainer.style.cssText = `
            margin-bottom: 12px;
            display: ${this.gradientSettings.type === 'linear' ? 'block' : 'none'};
        `;
        
        const angleLabel = document.createElement('div');
        angleLabel.textContent = '角度:';
        angleLabel.style.cssText = `
            font-size: 11px;
            color: #aaa;
            margin-bottom: 4px;
        `;
        angleContainer.appendChild(angleLabel);
        
        const angleInput = document.createElement('input');
        angleInput.type = 'range';
        angleInput.min = '0';
        angleInput.max = '360';
        angleInput.step = '1';
        angleInput.value = this.gradientSettings.angle;
        angleInput.style.cssText = `
            width: 100%;
            margin-bottom: 4px;
        `;
        
        const angleValue = document.createElement('div');
        angleValue.textContent = `${this.gradientSettings.angle}°`;
        angleValue.style.cssText = `
            font-size: 10px;
            color: #888;
            text-align: center;
        `;
        
        angleInput.addEventListener('input', () => {
            this.gradientSettings.angle = parseFloat(angleInput.value);
            angleValue.textContent = `${this.gradientSettings.angle}°`;
            this.updateGradientWidgets();
        });
        
        angleContainer.appendChild(angleInput);
        angleContainer.appendChild(angleValue);
        controlsPanel.appendChild(angleContainer);
        
        this.colorButtonsContainer.appendChild(controlsPanel);
        this.gradientControls = {
            typeSelector,
            linearBtn,
            radialBtn,
            angleInput,
            angleValue,
            angleContainer
        };
    }
    
    updateGradientWidgets() {
        // 更新渐变类型widget
        if (this.gradientTypeWidget) {
            this.gradientTypeWidget.value = this.gradientSettings.type;
            if (this.gradientTypeWidget.callback) {
                this.gradientTypeWidget.callback(this.gradientSettings.type);
            }
        }
        
        // 更新角度widget
        if (this.gradientAngleWidget) {
            this.gradientAngleWidget.value = this.gradientSettings.angle;
            if (this.gradientAngleWidget.callback) {
                this.gradientAngleWidget.callback(this.gradientSettings.angle);
            }
        }
    }
    
    cleanup() {
        try {
            // 清理资源
            this.currentColor = 'RED';
            this.currentMode = 'solid';
            this.colorButtons = null;
            this.colorDataMap = null;
            this.gradientButtons = null;
            this.gradientDataMap = null;
            this.modeButtons = null;
            
            // 移除DOM元素
            if (this.container && this.container.parentNode) {
                this.container.parentNode.removeChild(this.container);
            }
            
            this.container = null;
        } catch (error) {
            console.error("💡 清理颜色选择器失败:", error);
        }
    }
}

// 注册扩展
app.registerExtension({
    name: "ColoredLightNode",
    async beforeRegisterNodeDef(nodeType, nodeData, app) {
        // 精确匹配节点名称，确保只修改目标节点
        if (nodeData.name !== "ColoredLightNode") {
            return;
        }
        
        // 保存节点原始的onNodeCreated方法
        const originalOnNodeCreated = nodeType.prototype.onNodeCreated;
        
        // 修改节点的创建方法
        nodeType.prototype.onNodeCreated = function() {
            // 调用原始onNodeCreated
            if (originalOnNodeCreated) {
                originalOnNodeCreated.apply(this, arguments);
            }
            
            // 初始化尺寸，确保有足够的空间
            this.size = this.size || [300, 400];
            if (this.size[0] < 300) this.size[0] = 300;
            if (this.size[1] < 400) this.size[1] = 400;
            
            // 立即创建颜色选择器
            try {
                // 检查是否已经有颜色选择器
                if (!this.colorSelector) {
                    this.colorSelector = new ColoredLightNodeWidget(this);
                    
                    // 强制更新节点尺寸和位置
                    if (this.graph) {
                        this.graph.setDirtyCanvas(true, true);
                    }
                }
            } catch (error) {
                console.error("💡 创建颜色选择器失败:", error);
            }
        };
        
        // 保存原始的onRemoved方法
        const originalOnRemoved = nodeType.prototype.onRemoved;
        
        // 添加清理方法
        nodeType.prototype.onRemoved = function() {
            // 调用原始onRemoved
            if (originalOnRemoved) {
                originalOnRemoved.apply(this, arguments);
            }
            
            // 清理颜色选择器
            if (this.colorSelector) {
                this.colorSelector.cleanup();
                this.colorSelector = null;
            }
        };
        
        // 修改节点的onDrawBackground方法，确保正确处理颜色选择器的尺寸
        const originalOnDrawBackground = nodeType.prototype.onDrawBackground;
        nodeType.prototype.onDrawBackground = function(ctx) {
            if (originalOnDrawBackground) {
                originalOnDrawBackground.apply(this, arguments);
            }
            
            // 调整颜色选择器大小
            if (this.colorSelector && this.colorSelector.container) {
                const colorSelectorWidget = this.widgets.find(w => w.name === 'color_selector');
                if (colorSelectorWidget) {
                    if (this.size[0] < 300) {
                        this.size[0] = 300;
                    }
                    if (this.size[1] < 400) {
                        this.size[1] = 400;
                    }
                }
            }
        };
    }
});

