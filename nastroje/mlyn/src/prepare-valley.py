"""Resample ČÚZK DMR 5G and DMP float terrain grids into the mill frame.
Run from nastroje/mlyn with numpy and Pillow. See Podklady.txt for licensing.
"""
import json
from pathlib import Path
from urllib.request import urlretrieve

import numpy as np
from PIL import Image

site = json.loads(Path("src/site.json").read_text())
Path("build").mkdir(exist_ok=True)
def raster(name):
    file = Path("build", name+"-wide.tif")
    if not file.exists():
        urlretrieve("https://ags.cuzk.gov.cz/arcgis/rest/services/3D/"+name+
                    "/ImageServer/exportImage?bbox=-684380,-1110500,-681980,-1108100&bboxSR=5514"+
                    "&imageSR=5514&size=1200,1200&format=tiff&pixelType=F32&interpolation=RSP_BilinearInterpolation&f=image", file)
    with Image.open(file) as r:
        assert r.size == (1200,1200) and r.mode == "F"
        assert r.tag_v2[33922][3:5] == (-684380.,-1108100.)
        return np.asarray(r)
dtm, dsm = raster("dmr5g"), raster("dmp")

def axis(lo,hi):
    return np.r_[np.arange(lo-520,lo,20),np.arange(lo,hi,4),np.arange(hi,hi+521,20)]
grid = np.stack(np.meshgrid(axis(-192,400),axis(-192,480)),-1)
p = grid @ np.array(site["axis"]) + site["origin"]
uv = (p-[-684380,-1108100])*[.5,-.5]-.5
assert uv.min()>=0 and uv.max()<1199
i,j = np.floor(uv).astype(int).transpose(2,0,1)
a,b = (uv%1).transpose(2,0,1)
def sample(data):
    return ((1-a)*(1-b)*data[j,i]+a*(1-b)*data[j,i+1]+(1-a)*b*data[j+1,i]+a*b*data[j+1,i+1])
terrain = sample(dtm)
height = np.clip(sample(dsm)-terrain,0,30)
assert terrain.min()>420 and terrain.max()<620
# Centimetres above the mill datum, canopy in metres.
packed = np.empty(terrain.shape,dtype=[('y','<i2'),('trees','u1')])
packed['y'] = np.rint((terrain-482.7)*100)
packed['trees'] = np.rint(height)
Path('src/valley.bin').write_bytes(packed.tobytes())
print('Terrain',packed.shape, terrain.min(), terrain.max(), 'wooded',np.mean(height>4))
