"""
渐变编辑节点

提供自定义渐变编辑功能，直接输出渐变图像
"""

import numpy as np
import torch
from ..core.base_node import BaseImageNode


class GradientEditorNode(BaseImageNode):
    """渐变编辑节点 - 编辑自定义渐变并输出渐变图像"""
    
    @classmethod
    def INPUT_TYPES(cls):
        return {
            'required': {
                'width': ('INT', {
                    'default': 512,
                    'min': 1,
                    'max': 8192,
                    'step': 1,
                    'display': 'number',
                    'tooltip': '输出图像宽度'
                }),
                'height': ('INT', {
                    'default': 512,
                    'min': 1,
                    'max': 8192,
                    'step': 1,
                    'display': 'number',
                    'tooltip': '输出图像高度'
                }),
                'gradient_type': (['linear', 'radial'], {
                    'default': 'linear',
                    'tooltip': '渐变类型：linear（线性）或radial（径向）'
                }),
                'gradient_angle': ('FLOAT', {
                    'default': 0.0,
                    'min': 0.0,
                    'max': 360.0,
                    'step': 1.0,
                    'tooltip': '渐变角度（0-360度，仅线性渐变）'
                }),
                'gradient_stops': ('STRING', {
                    'default': '[{"pos":0.0,"color":[255,0,0]},{"pos":1.0,"color":[0,0,255]}]',
                    'tooltip': '渐变停止点JSON字符串'
                }),
            },
        }
    
    RETURN_TYPES = ('IMAGE',)
    RETURN_NAMES = ('image',)
    FUNCTION = 'generate_gradient'
    CATEGORY = '🔵BB colored light'
    OUTPUT_NODE = False
    
    def generate_gradient(self, width=512, height=512, gradient_type='linear', gradient_angle=0.0, gradient_stops=''):
        """生成渐变图像"""
        try:
            import json
            
            # 解析停止点数据
            stops_data = []
            if gradient_stops and gradient_stops.strip():
                try:
                    stops_data = json.loads(gradient_stops)
                    if not isinstance(stops_data, list) or len(stops_data) == 0:
                        stops_data = [
                            {'pos': 0.0, 'color': [255, 0, 0]},
                            {'pos': 1.0, 'color': [0, 0, 255]}
                        ]
                except Exception as e:
                    print(f"GradientEditorNode: Failed to parse gradient_stops: {e}")
                    stops_data = [
                        {'pos': 0.0, 'color': [255, 0, 0]},
                        {'pos': 1.0, 'color': [0, 0, 255]}
                    ]
            else:
                stops_data = [
                    {'pos': 0.0, 'color': [255, 0, 0]},
                    {'pos': 1.0, 'color': [0, 0, 255]}
                ]
            
            # 验证和规范化停止点
            stops = []
            for stop in stops_data:
                if isinstance(stop, dict) and 'pos' in stop and 'color' in stop:
                    color = stop['color']
                    if isinstance(color, list) and len(color) >= 3:
                        stops.append({
                            'pos': float(stop['pos']),
                            'color': [int(color[0]), int(color[1]), int(color[2])]
                        })
            
            # 确保至少有两个停止点
            if len(stops) < 2:
                stops = [
                    {'pos': 0.0, 'color': [255, 0, 0]},
                    {'pos': 1.0, 'color': [0, 0, 255]}
                ]
            
            # 按位置排序
            stops.sort(key=lambda x: x['pos'])
            
            # 创建图像数组
            image_array = np.zeros((height, width, 3), dtype=np.uint8)
            
            if gradient_type == 'linear':
                # 线性渐变
                angle = float(gradient_angle)
                
                # 将角度转换为弧度
                angle_rad = np.deg2rad(angle)
                cos_a = np.cos(angle_rad)
                sin_a = np.sin(angle_rad)
                
                # 创建坐标网格
                y, x = np.ogrid[:height, :width]
                # 归一化坐标到[-1, 1]
                x_norm = (x - width / 2) / (width / 2)
                y_norm = (y - height / 2) / (height / 2)
                
                # 计算渐变方向上的距离
                u = x_norm * cos_a + y_norm * sin_a
                # 归一化到[0, 1]
                u = (u + 1) / 2
                u = np.clip(u, 0, 1)
                
                # 向量化插值颜色
                for k in range(len(stops) - 1):
                    stop1 = stops[k]
                    stop2 = stops[k+1]
                    mask = (u >= stop1['pos']) & (u <= stop2['pos'])
                    if np.any(mask):
                        t = (u[mask] - stop1['pos']) / (stop2['pos'] - stop1['pos'])
                        t = np.clip(t, 0, 1)
                        for c in range(3):
                            image_array[mask, c] = (
                                stop1['color'][c] * (1 - t) + stop2['color'][c] * t
                            ).astype(np.uint8)
                
                # 处理边界情况
                mask_before = u < stops[0]['pos']
                if np.any(mask_before):
                    for c in range(3):
                        image_array[mask_before, c] = stops[0]['color'][c]
                
                mask_after = u > stops[-1]['pos']
                if np.any(mask_after):
                    for c in range(3):
                        image_array[mask_after, c] = stops[-1]['color'][c]
                        
            else:
                # 径向渐变
                center = [0.5, 0.5]
                
                # 创建坐标网格
                y, x = np.ogrid[:height, :width]
                # 归一化坐标到[0, 1]
                x_norm = x / width
                y_norm = y / height
                
                # 计算距离中心的距离
                dx = x_norm - center[0]
                dy = y_norm - center[1]
                distance = np.sqrt(dx**2 + dy**2)
                
                # 计算最大距离（从中心到四个角的距离）
                corners = [
                    np.sqrt((0 - center[0])**2 + (0 - center[1])**2),
                    np.sqrt((1 - center[0])**2 + (0 - center[1])**2),
                    np.sqrt((0 - center[0])**2 + (1 - center[1])**2),
                    np.sqrt((1 - center[0])**2 + (1 - center[1])**2)
                ]
                max_dist = max(corners)
                
                # 归一化距离到[0, 1]
                distance = distance / max_dist
                distance = np.clip(distance, 0, 1)
                
                # 向量化插值颜色
                for k in range(len(stops) - 1):
                    stop1 = stops[k]
                    stop2 = stops[k+1]
                    mask = (distance >= stop1['pos']) & (distance <= stop2['pos'])
                    if np.any(mask):
                        t = (distance[mask] - stop1['pos']) / (stop2['pos'] - stop1['pos'])
                        t = np.clip(t, 0, 1)
                        for c in range(3):
                            image_array[mask, c] = (
                                stop1['color'][c] * (1 - t) + stop2['color'][c] * t
                            ).astype(np.uint8)
                
                # 处理边界情况
                mask_before = distance < stops[0]['pos']
                if np.any(mask_before):
                    for c in range(3):
                        image_array[mask_before, c] = stops[0]['color'][c]
                
                mask_after = distance > stops[-1]['pos']
                if np.any(mask_after):
                    for c in range(3):
                        image_array[mask_after, c] = stops[-1]['color'][c]
            
            # 转换为tensor
            gradient_tensor = torch.from_numpy(image_array.astype(np.float32) / 255.0)
            
            # 添加批次维度
            if len(gradient_tensor.shape) == 3:
                gradient_tensor = gradient_tensor.unsqueeze(0)
            
            return (gradient_tensor,)
            
        except Exception as e:
            print(f"GradientEditorNode error: {e}")
            import traceback
            traceback.print_exc()
            # 错误时返回默认渐变图像
            default_array = np.zeros((height, width, 3), dtype=np.uint8)
            default_tensor = torch.from_numpy(default_array.astype(np.float32) / 255.0)
            if len(default_tensor.shape) == 3:
                default_tensor = default_tensor.unsqueeze(0)
            return (default_tensor,)

