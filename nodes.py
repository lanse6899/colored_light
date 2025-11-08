"""
ComfyUI-Curve 主节点入口文件

彩色光源节点
"""

# 从模块化系统导入所有必要的组件
from nodes import (
    NODE_CLASS_MAPPINGS,
    NODE_DISPLAY_NAME_MAPPINGS, 
    NODE_CLASS_TO_JS_FILE,
    WEB_DIRECTORY
)

# 导出所有必要的变量供ComfyUI使用
__all__ = [
    'NODE_CLASS_MAPPINGS', 
    'NODE_DISPLAY_NAME_MAPPINGS', 
    'NODE_CLASS_TO_JS_FILE',
    'WEB_DIRECTORY'
]

# 版本信息
__version__ = "1.0.0"
__description__ = "Colored Light Node for ComfyUI"
