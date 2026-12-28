# 달 지도 만들기: LOLA 높낮이(USGS, 118 m급 128 ppd)와 LROC 색(NASA SVS 4720)을 경도 -100..100, 위도 -90..90 으로
import numpy as np,rasterio,json,base64,sys
from rasterio.enums import Resampling
from scipy.ndimage import map_coordinates,spline_filter
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
OUT='/tmp/obs/out/sky/';W,H=3600,3240
r=rasterio.open('/tmp/dl/moon/dem.cub');print(r.width,r.height,r.dtypes,r.crs,r.transform,r.nodata,r.scales,r.offsets)
rows=[]
ppd=r.width/360;f=ppd*200/W # 원본 화소/새 화소
# 통째로 절반으로 줄여 읽은 뒤 정확한 자리로 다시 뽑는다
w2,h2=r.width//2,r.height//2
a=r.read(1,out_shape=(h2,w2),resampling=Resampling.average).astype(np.float32)
s,o=r.scales[0],r.offsets[0];a=a*s+o
print('범위',np.nanmin(a),np.nanmax(a));lon0=r.transform.c/1737400*180/np.pi if r.crs and r.crs.is_projected else r.transform.c;print('왼쪽 경도',lon0)
np.save('/tmp/dl/moon/half.npy',a)
