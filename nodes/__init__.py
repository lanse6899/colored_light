"""
ComfyUI-Curve模块化节点系统

彩色光源节点模块
"""

# 导入节点
from .colored_light.colored_light import ColoredLightNode
from .gradient_editor.gradient_editor import GradientEditorNode


# 节点映射
NODE_CLASS_MAPPINGS = {
    "ColoredLightNode": ColoredLightNode,
    "GradientEditorNode": GradientEditorNode,
}

NODE_DISPLAY_NAME_MAPPINGS = {
    "ColoredLightNode": "🔵BB 色板",
    "GradientEditorNode": "🔵BB 渐变编辑器",
}

# JS文件映射
NODE_CLASS_TO_JS_FILE = {
    "ColoredLightNode": "ColoredLightNode.js",
    "GradientEditorNode": "GradientEditorNode.js",
}

# Web目录设置
WEB_DIRECTORY = "./web"

__all__ = [
    'NODE_CLASS_MAPPINGS', 
    'NODE_DISPLAY_NAME_MAPPINGS', 
    'NODE_CLASS_TO_JS_FILE',
    'WEB_DIRECTORY'
]
