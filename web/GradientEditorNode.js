import { app } from "../../../scripts/app.js";

/*
 * GradientEditorNode.js - 渐变编辑节点
 * 
 * 提供自定义渐变编辑功能
 */

class GradientEditorNodeWidget {
    constructor(node, options = {}) {
        if (!node) {
            this.node = { widgets: [], id: "unknown" };
        } else {
            this.node = node;
        }
        
        this.options = Object.assign({
            addToNode: true
        }, options);
        
        // 查找widgets
        this.gradientTypeWidget = null;
        this.gradientAngleWidget = null;
        this.gradientStopsWidget = null;
        if (node && node.widgets && Array.isArray(node.widgets)) {
            this.gradientTypeWidget = node.widgets.find(w => w.name === 'gradient_type');
            this.gradientAngleWidget = node.widgets.find(w => w.name === 'gradient_angle');
            this.gradientStopsWidget = node.widgets.find(w => w.name === 'gradient_stops');
        }
        
        // 自定义渐变状态
        this.customGradient = {
            type: 'linear',
            angle: 0,
            stops: [
                { pos: 0.0, color: [255, 0, 0] },
                { pos: 1.0, color: [0, 0, 255] }
            ]
        };
        
        // 从widgets读取值
        if (this.gradientTypeWidget && this.gradientTypeWidget.value) {
            this.customGradient.type = this.gradientTypeWidget.value;
        }
        if (this.gradientAngleWidget && this.gradientAngleWidget.value !== undefined) {
            this.customGradient.angle = parseFloat(this.gradientAngleWidget.value) || 0;
        }
        if (this.gradientStopsWidget && this.gradientStopsWidget.value) {
            try {
                const stops = JSON.parse(this.gradientStopsWidget.value);
                if (Array.isArray(stops) && stops.length > 0) {
                    this.customGradient.stops = stops;
                }
            } catch (e) {
                console.warn("Failed to parse gradient stops:", e);
            }
        }
        
        try {
            this.createWidget();
        } catch (error) {
            console.error("💡 渐变编辑器初始化错误", error);
        }
    }
    
    createWidget() {
        // 创建容器
        this.container = document.createElement('div');
        this.container.id = `gradient-editor-${this.node.id || Date.now()}`;
        this.container.style.cssText = `
            width: 100%; 
            min-height: 400px; 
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
        
        // 创建控制面板
        this.createControls();
        
        // 添加到ComfyUI节点
        try {
            if (this.options.addToNode) {
                if (!this.node || !this.node.addDOMWidget) {
                    return;
                }
                
                this.node.addDOMWidget('gradient_editor', 'div', this.container);
            }
        } catch (error) {
            console.error("💡 DOM widget 添加失败", error);
        }
    }
    
    createControls() {
        // 渐变类型选择
        const typeLabel = document.createElement('div');
        typeLabel.textContent = '渐变类型:';
        typeLabel.style.cssText = `
            font-size: 11px;
            color: #aaa;
            margin-bottom: 4px;
        `;
        this.container.appendChild(typeLabel);
        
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
            background: ${this.customGradient.type === 'linear' ? '#4a4a4a' : '#2a2a2a'};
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
            background: ${this.customGradient.type === 'radial' ? '#4a4a4a' : '#2a2a2a'};
            border: 1px solid #555;
            border-radius: 4px;
            color: #fff;
            cursor: pointer;
            font-size: 11px;
        `;
        
        linearBtn.addEventListener('click', () => {
            this.customGradient.type = 'linear';
            linearBtn.style.background = '#4a4a4a';
            radialBtn.style.background = '#2a2a2a';
            angleContainer.style.display = 'block';
            this.updateWidgets();
        });
        
        radialBtn.addEventListener('click', () => {
            this.customGradient.type = 'radial';
            radialBtn.style.background = '#4a4a4a';
            linearBtn.style.background = '#2a2a2a';
            angleContainer.style.display = 'none';
            this.updateWidgets();
        });
        
        typeSelector.appendChild(linearBtn);
        typeSelector.appendChild(radialBtn);
        this.container.appendChild(typeSelector);
        
        // 角度选择器（仅线性渐变）
        const angleContainer = document.createElement('div');
        angleContainer.style.cssText = `
            margin-bottom: 12px;
            display: ${this.customGradient.type === 'linear' ? 'block' : 'none'};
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
        angleInput.value = this.customGradient.angle;
        angleInput.style.cssText = `
            width: 100%;
            margin-bottom: 4px;
        `;
        
        const angleValue = document.createElement('div');
        angleValue.textContent = `${this.customGradient.angle}°`;
        angleValue.style.cssText = `
            font-size: 10px;
            color: #888;
            text-align: center;
        `;
        
        angleInput.addEventListener('input', () => {
            this.customGradient.angle = parseFloat(angleInput.value);
            angleValue.textContent = `${this.customGradient.angle}°`;
            this.updateWidgets();
        });
        
        angleContainer.appendChild(angleInput);
        angleContainer.appendChild(angleValue);
        this.container.appendChild(angleContainer);
        
        // 编辑渐变按钮
        const editBtn = document.createElement('button');
        editBtn.textContent = '编辑渐变';
        editBtn.style.cssText = `
            width: 100%;
            padding: 8px;
            background: #3a3a3a;
            border: 1px solid #555;
            border-radius: 4px;
            color: #fff;
            cursor: pointer;
            font-size: 12px;
            margin-bottom: 12px;
        `;
        
        editBtn.addEventListener('click', () => {
            this.openGradientEditor();
        });
        
        this.container.appendChild(editBtn);
        
        this.gradientControls = {
            typeSelector,
            linearBtn,
            radialBtn,
            angleInput,
            angleValue,
            angleContainer
        };
    }
    
    openGradientEditor() {
        // 创建渐变编辑对话框
        const dialog = document.createElement('dialog');
        dialog.style.cssText = `
            background: #2a2a2a;
            border: 1px solid #555;
            border-radius: 8px;
            padding: 16px;
            min-width: 400px;
            max-width: 600px;
            color: #fff;
        `;
        
        const title = document.createElement('h3');
        title.textContent = '渐变编辑器';
        title.style.cssText = `
            margin: 0 0 16px 0;
            font-size: 14px;
            color: #fff;
        `;
        dialog.appendChild(title);
        
        // 渐变类型切换
        const typeLabel = document.createElement('div');
        typeLabel.textContent = '渐变类型:';
        typeLabel.style.cssText = `
            font-size: 11px;
            color: #aaa;
            margin-bottom: 4px;
        `;
        dialog.appendChild(typeLabel);
        
        const typeSelector = document.createElement('div');
        typeSelector.style.cssText = `
            display: flex;
            gap: 8px;
            margin-bottom: 16px;
        `;
        
        const linearBtn = document.createElement('button');
        linearBtn.textContent = '线性';
        linearBtn.style.cssText = `
            flex: 1;
            padding: 4px 8px;
            background: ${this.customGradient.type === 'linear' ? '#4a4a4a' : '#2a2a2a'};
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
            background: ${this.customGradient.type === 'radial' ? '#4a4a4a' : '#2a2a2a'};
            border: 1px solid #555;
            border-radius: 4px;
            color: #fff;
            cursor: pointer;
            font-size: 11px;
        `;
        
        linearBtn.addEventListener('click', () => {
            this.customGradient.type = 'linear';
            linearBtn.style.background = '#4a4a4a';
            radialBtn.style.background = '#2a2a2a';
            renderStops();
            updatePreview();
        });
        
        radialBtn.addEventListener('click', () => {
            this.customGradient.type = 'radial';
            radialBtn.style.background = '#4a4a4a';
            linearBtn.style.background = '#2a2a2a';
            renderStops();
            updatePreview();
        });
        
        typeSelector.appendChild(linearBtn);
        typeSelector.appendChild(radialBtn);
        dialog.appendChild(typeSelector);
        
        // 颜色停止点列表
        const stopsContainer = document.createElement('div');
        stopsContainer.id = 'gradient-stops-container';
        stopsContainer.style.cssText = `
            margin-bottom: 16px;
            max-height: 300px;
            overflow-y: auto;
        `;
        dialog.appendChild(stopsContainer);
        
        // 添加停止点按钮
        const addStopBtn = document.createElement('button');
        addStopBtn.textContent = '+ 添加颜色停止点';
        addStopBtn.style.cssText = `
            width: 100%;
            padding: 8px;
            background: #3a3a3a;
            border: 1px solid #555;
            border-radius: 4px;
            color: #fff;
            cursor: pointer;
            font-size: 11px;
            margin-bottom: 16px;
        `;
        
        const renderStops = () => {
            stopsContainer.innerHTML = '';
            this.customGradient.stops.forEach((stop, index) => {
                const stopItem = document.createElement('div');
                stopItem.style.cssText = `
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 8px;
                    background: #1e1e1e;
                    border-radius: 4px;
                    margin-bottom: 8px;
                `;
                
                // 位置滑块
                const posLabel = document.createElement('span');
                posLabel.textContent = '位置:';
                posLabel.style.cssText = `font-size: 10px; color: #aaa; width: 40px;`;
                
                const posInput = document.createElement('input');
                posInput.type = 'range';
                posInput.min = '0';
                posInput.max = '1';
                posInput.step = '0.01';
                posInput.value = stop.pos;
                posInput.style.cssText = `
                    flex: 1;
                    height: 6px;
                    background: #2a2a2a;
                    border-radius: 3px;
                    outline: none;
                    -webkit-appearance: none;
                `;
                
                posInput.style.setProperty('-webkit-appearance', 'none');
                posInput.style.setProperty('appearance', 'none');
                posInput.style.setProperty('background', 'transparent');
                posInput.style.setProperty('cursor', 'pointer');
                
                const posValue = document.createElement('span');
                posValue.textContent = `${(stop.pos * 100).toFixed(0)}%`;
                posValue.style.cssText = `
                    font-size: 10px;
                    color: #aaa;
                    width: 40px;
                    text-align: right;
                `;
                
                let isDragging = false;
                posInput.addEventListener('input', () => {
                    stop.pos = Math.max(0, Math.min(1, parseFloat(posInput.value) || 0));
                    posValue.textContent = `${(stop.pos * 100).toFixed(0)}%`;
                    this.updateWidgets();
                    updatePreview();
                });
                
                posInput.addEventListener('mousedown', () => {
                    isDragging = true;
                });
                
                posInput.addEventListener('mouseup', () => {
                    if (isDragging) {
                        this.customGradient.stops.sort((a, b) => a.pos - b.pos);
                        renderStops();
                        isDragging = false;
                    }
                });
                
                // 颜色选择器
                const colorLabel = document.createElement('span');
                colorLabel.textContent = '颜色:';
                colorLabel.style.cssText = `font-size: 10px; color: #aaa; width: 40px;`;
                
                const colorInput = document.createElement('input');
                colorInput.type = 'color';
                colorInput.value = `#${stop.color.map(c => c.toString(16).padStart(2, '0')).join('')}`;
                colorInput.style.cssText = `
                    width: 50px;
                    height: 30px;
                    border: 1px solid #555;
                    border-radius: 4px;
                    cursor: pointer;
                `;
                
                colorInput.addEventListener('input', () => {
                    const hex = colorInput.value;
                    const r = parseInt(hex.substr(1, 2), 16);
                    const g = parseInt(hex.substr(3, 2), 16);
                    const b = parseInt(hex.substr(5, 2), 16);
                    stop.color = [r, g, b];
                    rInput.value = r;
                    gInput.value = g;
                    bInput.value = b;
                    this.updateWidgets();
                    updatePreview();
                });
                
                // RGB输入
                const rInput = document.createElement('input');
                rInput.type = 'number';
                rInput.min = '0';
                rInput.max = '255';
                rInput.value = stop.color[0];
                rInput.style.cssText = `
                    width: 50px;
                    padding: 4px;
                    background: #2a2a2a;
                    border: 1px solid #555;
                    border-radius: 4px;
                    color: #fff;
                    font-size: 11px;
                `;
                
                const gInput = document.createElement('input');
                gInput.type = 'number';
                gInput.min = '0';
                gInput.max = '255';
                gInput.value = stop.color[1];
                gInput.style.cssText = `
                    width: 50px;
                    padding: 4px;
                    background: #2a2a2a;
                    border: 1px solid #555;
                    border-radius: 4px;
                    color: #fff;
                    font-size: 11px;
                `;
                
                const bInput = document.createElement('input');
                bInput.type = 'number';
                bInput.min = '0';
                bInput.max = '255';
                bInput.value = stop.color[2];
                bInput.style.cssText = `
                    width: 50px;
                    padding: 4px;
                    background: #2a2a2a;
                    border: 1px solid #555;
                    border-radius: 4px;
                    color: #fff;
                    font-size: 11px;
                `;
                
                const updateColor = () => {
                    stop.color = [
                        parseInt(rInput.value) || 0,
                        parseInt(gInput.value) || 0,
                        parseInt(bInput.value) || 0
                    ];
                    const hex = `#${stop.color.map(c => c.toString(16).padStart(2, '0')).join('')}`;
                    colorInput.value = hex;
                    this.updateWidgets();
                    updatePreview();
                };
                
                rInput.addEventListener('input', updateColor);
                gInput.addEventListener('input', updateColor);
                bInput.addEventListener('input', updateColor);
                
                // 删除按钮
                const deleteBtn = document.createElement('button');
                deleteBtn.textContent = '×';
                deleteBtn.style.cssText = `
                    width: 24px;
                    height: 24px;
                    padding: 0;
                    background: #4a2a2a;
                    border: 1px solid #555;
                    border-radius: 4px;
                    color: #ff6666;
                    cursor: pointer;
                    font-size: 16px;
                    line-height: 1;
                `;
                
                deleteBtn.addEventListener('click', () => {
                    if (this.customGradient.stops.length > 2) {
                        this.customGradient.stops.splice(index, 1);
                        renderStops();
                        this.updateWidgets();
                        updatePreview();
                    }
                });
                
                stopItem.appendChild(posLabel);
                stopItem.appendChild(posInput);
                stopItem.appendChild(posValue);
                stopItem.appendChild(colorLabel);
                stopItem.appendChild(colorInput);
                stopItem.appendChild(rInput);
                stopItem.appendChild(gInput);
                stopItem.appendChild(bInput);
                stopItem.appendChild(deleteBtn);
                
                stopsContainer.appendChild(stopItem);
            });
        };
        
        addStopBtn.addEventListener('click', () => {
            const currentStops = this.customGradient.stops;
            const newPos = currentStops.length > 0 
                ? (currentStops[currentStops.length - 1].pos + 1) / 2
                : 0.5;
            currentStops.push({
                pos: Math.min(1, newPos),
                color: [128, 128, 128]
            });
            currentStops.sort((a, b) => a.pos - b.pos);
            renderStops();
            this.updateWidgets();
            updatePreview();
        });
        
        renderStops();
        dialog.appendChild(addStopBtn);
        
        // 预览区域
        const previewLabel = document.createElement('div');
        previewLabel.textContent = '预览:';
        previewLabel.style.cssText = `
            font-size: 11px;
            color: #aaa;
            margin-bottom: 4px;
        `;
        dialog.appendChild(previewLabel);
        
        const preview = document.createElement('div');
        preview.style.cssText = `
            width: 100%;
            height: 60px;
            border: 1px solid #555;
            border-radius: 4px;
            margin-bottom: 16px;
            background: ${this.getGradientPreviewCSS()};
        `;
        dialog.appendChild(preview);
        
        const updatePreview = () => {
            preview.style.background = this.getGradientPreviewCSS();
        };
        
        // 按钮容器
        const buttonContainer = document.createElement('div');
        buttonContainer.style.cssText = `
            display: flex;
            gap: 8px;
        `;
        
        const saveBtn = document.createElement('button');
        saveBtn.textContent = '保存';
        saveBtn.style.cssText = `
            flex: 1;
            padding: 8px;
            background: #4a4a4a;
            border: 1px solid #555;
            border-radius: 4px;
            color: #fff;
            cursor: pointer;
            font-size: 11px;
        `;
        
        saveBtn.addEventListener('click', () => {
            this.updateWidgets();
            dialog.close();
        });
        
        const cancelBtn = document.createElement('button');
        cancelBtn.textContent = '取消';
        cancelBtn.style.cssText = `
            flex: 1;
            padding: 8px;
            background: #2a2a2a;
            border: 1px solid #555;
            border-radius: 4px;
            color: #fff;
            cursor: pointer;
            font-size: 11px;
        `;
        
        cancelBtn.addEventListener('click', () => {
            dialog.close();
        });
        
        buttonContainer.appendChild(saveBtn);
        buttonContainer.appendChild(cancelBtn);
        dialog.appendChild(buttonContainer);
        
        document.body.appendChild(dialog);
        dialog.showModal();
        
        dialog.addEventListener('close', () => {
            document.body.removeChild(dialog);
        });
    }
    
    getGradientPreviewCSS() {
        const currentStops = this.customGradient.stops;
        const stops = currentStops.map(stop => {
            const hex = `#${stop.color.map(c => c.toString(16).padStart(2, '0')).join('')}`;
            return `${hex} ${stop.pos * 100}%`;
        }).join(', ');
        
        if (this.customGradient.type === 'radial') {
            return `radial-gradient(circle, ${stops})`;
        } else {
            const angle = this.customGradient.angle;
            return `linear-gradient(${angle}deg, ${stops})`;
        }
    }
    
    updateWidgets() {
        // 更新渐变类型widget
        if (this.gradientTypeWidget) {
            this.gradientTypeWidget.value = this.customGradient.type;
            if (this.gradientTypeWidget.callback) {
                this.gradientTypeWidget.callback(this.customGradient.type);
            }
        }
        
        // 更新角度widget
        if (this.gradientAngleWidget) {
            this.gradientAngleWidget.value = this.customGradient.angle;
            if (this.gradientAngleWidget.callback) {
                this.gradientAngleWidget.callback(this.customGradient.angle);
            }
        }
        
        // 更新停止点widget
        if (this.gradientStopsWidget) {
            const stopsJson = JSON.stringify(this.customGradient.stops);
            this.gradientStopsWidget.value = stopsJson;
            if (this.gradientStopsWidget.callback) {
                this.gradientStopsWidget.callback(stopsJson);
            }
        }
        
        // 触发节点更新
        const node = this.node;
        if (node) {
            if (node.graph) {
                node.graph.setDirtyCanvas(true, true);
            }
        }
    }
    
    cleanup() {
        try {
            if (this.container && this.container.parentNode) {
                this.container.parentNode.removeChild(this.container);
            }
            this.container = null;
        } catch (error) {
            console.error("💡 清理渐变编辑器失败:", error);
        }
    }
}

// 注册节点扩展
app.registerExtension({
    name: "GradientEditorNode",
    async beforeRegisterNodeDef(nodeType, nodeData, app) {
        if (nodeData.name === "GradientEditorNode") {
            // 保存原始的onNodeCreated方法
            const originalOnNodeCreated = nodeType.prototype.onNodeCreated;
            
            // 添加自定义UI
            nodeType.prototype.onNodeCreated = function() {
                if (originalOnNodeCreated) {
                    originalOnNodeCreated.apply(this, arguments);
                }
                
                // 初始化尺寸
                this.size = this.size || [300, 500];
                if (this.size[0] < 300) this.size[0] = 300;
                if (this.size[1] < 500) this.size[1] = 500;
                
                // 创建渐变编辑器
                try {
                    if (!this.gradientEditor) {
                        this.gradientEditor = new GradientEditorNodeWidget(this);
                    }
                } catch (error) {
                    console.error("💡 创建渐变编辑器失败:", error);
                }
            };
            
            // 保存原始的onRemoved方法
            const originalOnRemoved = nodeType.prototype.onRemoved;
            
            // 添加清理方法
            nodeType.prototype.onRemoved = function() {
                if (originalOnRemoved) {
                    originalOnRemoved.apply(this, arguments);
                }
                
                if (this.gradientEditor) {
                    this.gradientEditor.cleanup();
                    this.gradientEditor = null;
                }
            };
        }
    }
});

