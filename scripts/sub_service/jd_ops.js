// 京东模块
var jd_ops = {
    init: function () {
        jd_ops.eventBind();
    },
    eventBind: function () {
        jd_ops.initPagePop();
    },
    initPagePop: function () {
        this.addPosBtn();
    },
    addPosBtn: function (){
        if (document.querySelector('.posi_btn')) return;
        let modal = `<div class="posi_btn"><span>开始运行</span><img style="display: none;" src=""  alt=""/></div>`;
        $("body").append(modal);
        $(".posi_btn").click(function () {
            if($(this).hasClass('dis')){
                console.log("请勿重复点击")
                return;
            }
            let bool = document.querySelectorAll('.fe-tab-hd .fe-tab-item')[2].classList.contains('curr');
            if(!bool){
                console.log("请选择审核通过")
                return;
            }
            document.querySelector(".posi_btn img").src = chrome.runtime.getURL('static/images/update.png');
            document.querySelector(".posi_btn img").style.display = 'flex';
            document.querySelector(".posi_btn span").style.display = 'none';
            jd_ops.setIframeList()
        });
    },
    setIframeList: function () {
        let list = document.querySelectorAll("#rxInfoTable .fut-base .time");
        function start(list, num) {
            if(num>=list.length){
                console.log("end...")
                document.querySelector(".posi_btn img").src = '';
                document.querySelector(".posi_btn img").style.display = 'none';
                document.querySelector(".posi_btn span").style.display = 'flex';
                $(".posi_btn").removeClass('dis')
                return;
            }
            console.log(list[num],list[num].nextElementSibling, list[num].innerText)
            let id = list[num].nextElementSibling.querySelector('span').innerText;
            let sn = list[num].nextElementSibling.nextElementSibling.querySelector('span').innerText;
            let time = list[num].innerText;
            let src = document.querySelector(`#imgs_${id} img`)?.src;
            if(src){
                jd_ops.addImage(src, sn,time).then(()=>{
                    start(list, num+1);
                })
            }

            console.log("start...")
        }
        start(list, 0)
    },
    addImage: function (src, sn, time){
        return new Promise((resolve, reject)=>{
            let img = document.createElement('img');
            img.src = src;
            img.crossOrigin = 'anonymous';
            img.className = sn + "img";
            document.body.appendChild(img);
            img.onload = function () {
                jd_ops.createScaledCanvas(img).then(({base64})=>{
                    chrome.runtime.sendMessage({'name': 'save', 'data': {
                            base64: base64,
                            sn: sn,
                            time: time
                        }});
                    resolve()
                })
                img.remove();
            }
        })
    },
    createScaledCanvas: function (img, maxSize = document.body.clientWidth) {
        return new Promise((resolve) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');

            const scale = Math.min(
                maxSize / img.naturalWidth,
                maxSize / img.naturalHeight,
                1
            );

            canvas.width = img.naturalWidth * scale;
            canvas.height = img.naturalHeight * scale;
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

            const originalData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const sharpenedData = this.applySharpening(originalData);

            ctx.putImageData(sharpenedData, 0, 0);
            const base64Data = canvas.toDataURL('image/png'); // 默认是 PNG 格式

            resolve({
                base64: base64Data
            });
        });
    },
    applySharpening: function (imageData) {
        const width = imageData.width;
        const height = imageData.height;
        const data = imageData.data;
        const outputData = new Uint8ClampedArray(data.length);

        const kernel = [
            [ 0, -1,  0 ],
            [-1,  5, -1 ],
            [ 0, -1,  0 ]
        ];

        const kernelSum = kernel.flat().reduce((a, b) => a + b, 0) || 1;

        for (let y = 1; y < height - 1; y++) {
            for (let x = 1; x < width - 1; x++) {
                const index = (y * width + x) * 4;
                let r = 0, g = 0, b = 0;

                // 卷积计算
                for (let ky = -1; ky <= 1; ky++) {
                    for (let kx = -1; kx <= 1; kx++) {
                        const weight = kernel[ky + 1][kx + 1];

                        const srcIndex = ((y + ky) * width + (x + kx)) * 4;
                        r += data[srcIndex] * weight;
                        g += data[srcIndex + 1] * weight;
                        b += data[srcIndex + 2] * weight;
                    }
                }

                outputData[index] = Math.min(255, Math.max(0, r / kernelSum));
                outputData[index + 1] = Math.min(255, Math.max(0, g / kernelSum));
                outputData[index + 2] = Math.min(255, Math.max(0, b / kernelSum));
                outputData[index + 3] = data[index + 3]; // 保留 alpha 通道
            }
        }

        return new ImageData(outputData, width, height);
    },
}
