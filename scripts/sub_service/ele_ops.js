// pdd模块
var ele_ops = {
    init: function () {
        ele_ops.eventBind();
    },
    eventBind: function () {
        ele_ops.initPagePop();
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
            document.querySelector(".posi_btn img").src = chrome.runtime.getURL('static/images/update.png');
            document.querySelector(".posi_btn img").style.display = 'flex';
            document.querySelector(".posi_btn span").style.display = 'none';
            ele_ops.setIframeList()
        });
    },
    setIframeList: function () {
        let list = document.querySelectorAll('#rc-tabs-0-panel-done .ant-table-wrapper table tbody tr');
        function start(list, num) {
            if(num>=list.length){
                console.log("end...")
                document.querySelector(".posi_btn img").src = '';
                document.querySelector(".posi_btn img").style.display = 'none';
                document.querySelector(".posi_btn span").style.display = 'flex';
                $(".posi_btn").removeClass('dis')
                return;
            }
            let sn = list[num].querySelector('td:nth-child(1)').innerText;
            let time = list[num].querySelector('td:nth-child(2)').innerText;

            ele_ops.addImage(sn,time).then(()=>{
                start(list, num+1);
            })
            console.log("start...")
        }
        start(list, 0)
    },
    addImage: function (sn, time){
        return new Promise((resolve)=>{
            fetch(`https://health-audit.ele.me/ebai/prescription/order/details/${sn}`, {
                method: 'GET',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                },
            })
            .then(response => {
                return response.json();
            })
            .then(res => {
                console.log('获取到的数据:', res);
                if(!res?.data) {
                    return resolve()
                }
                let list = res.data.urls;
                function getImageBase(arr, num){
                    if(num>=arr.length){
                        return resolve()
                    }
                    fetch(arr[num], {
                        method: 'GET',
                        credentials: 'include',
                    })
                    .then(response => {
                        return response.blob();
                    })
                    .then(file => {
                        const reader = new FileReader();
                        reader.onload = () => {
                            chrome.runtime.sendMessage({'name': 'save', 'data': {
                                base64: reader.result,
                                sn: sn,
                                time: time
                            }});
                            getImageBase(arr, num+1)
                        };
                        reader.readAsDataURL(file );
                    });
                }
                getImageBase(list, 0)
            });
        })
    },

}
