// pdd模块
var meituan_ops = {
    init: function () {
        meituan_ops.eventBind();
    },
    eventBind: function () {
        meituan_ops.initPagePop();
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
            meituan_ops.setIframeList()
        });
    },
    setIframeList: function () {
        let list = document.querySelectorAll('.boo-tabs-tabpane .table-content .boo-table-body table tbody tr')
        function start(list, num) {
            if(num>=list.length){
                console.log("end...")
                document.querySelector(".posi_btn img").src = '';
                document.querySelector(".posi_btn img").style.display = 'none';
                document.querySelector(".posi_btn span").style.display = 'flex';
                $(".posi_btn").removeClass('dis')
                return;
            }
            let sn = list[num].querySelector('td:nth-child(1) span').innerText;
            let time = list[num].querySelector('td:nth-child(3)').innerText;
            let id = localStorage.getItem('pageNotice').split('_')[0];

            meituan_ops.addImage(sn,id,time).then(()=>{
                start(list, num+1);
            })
            console.log("start...")
        }
        start(list, 0)
    },
    addImage: function (sn,id, time){
        return new Promise((resolve, reject)=>{
            fetch(`https://yiyao.meituan.com/v1/prescription/history/detail/query?orderViewId=${sn}&wmPoiId=${id}&yodaReady=h5&csecplatform=4&csecversion=4.0.2`, {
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
                    if(!res?.data) {
                        return resolve()
                    };
                    let list = res.data.prescriptionInfos.map((item)=>item.prescriptionUrl);
                    function getImageBase(arr, num){
                        if(num>=arr.length){
                            return resolve()
                        }
                        fetch(arr[num])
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
