var icp_content_ops = {
    init: function () {
        this.eventBind();
    },
    eventBind:function(){
        icp_content_ops.initPopContext();
    },
    initPopContext: function () {
        if (icp_tools_common_ops.isPinDuoDuo()){
            pdd_ops.init()
        } else if( icp_tools_common_ops.isMeiTuan()){
            meituan_ops.init()
        } else if ( icp_tools_common_ops.isShopJd() ) {
            jd_ops.init()
        } else if ( icp_tools_common_ops.isTaobao()) {
            // icp_judgment_ops.init();
        } else if ( icp_tools_common_ops.isEleme()){
            ele_ops.init()
        } else {
            console.log('插件保持静默')
        }
    },
}
if (window.self !== window.top) {
    console.log('当前在iframe中运行，域名：', document.domain);

    // 等待iframe文档完全加载
    if (document.readyState === 'complete') {
        icp_content_ops.init();
    } else {
        window.addEventListener('load', ()=>icp_content_ops.init());
    }
}


chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    const {name} = message;


});
