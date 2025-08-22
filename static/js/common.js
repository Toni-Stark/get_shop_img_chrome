const icp_tools_common_ops = {
    isPinDuoDuo:function () {
        var host = window.location.host;
        var host_reg = 'mms.pinduoduo.com';
        var pathname = window.location.pathname;
        var pathname_reg = '/orders/medicine';
        var search = window.location.search;
        var search_reg = '?msfrom=mms_sidenav';
        return (host === host_reg && pathname === pathname_reg && search === search_reg)
    },
    isMeiTuan:function () {
        var host = window.location.host;
        var host_reg = 'yiyao.meituan.com';
        var pathname = window.location.pathname;
        var pathname_reg_1 = '/main/frame';
        var pathname_reg_2 = '/page/ysorder';

        return (host === host_reg && (pathname === pathname_reg_1||pathname === pathname_reg_2))
    },
    isShopJd:function () {
        var host = window.location.host;
        var host_reg = 'rx.shop.jd.com';
        var pathname = window.location.pathname;
        var pathname_reg = '/rx/rxInfo_list.action';
        return (host === host_reg && pathname === pathname_reg)
    },
    isTaobao:function () {
        var host = window.location.host;
        var host_kw = 'work.tianmao.com';
        return (host_kw.indexOf( host ) > -1);
    },
    isEleme:function () {
        var host = window.location.host;
        var host_reg = 'nr.ele.me';
        var pathname = window.location.pathname;
        var pathname_reg_1 = '/alsc-medicine/ebai-pc';
        var pathname_reg_2 = '/app/eleme-nr-bfe-newretail/common-next';

        return (host === host_reg && (pathname === pathname_reg_1||pathname === pathname_reg_2))
    },
};

