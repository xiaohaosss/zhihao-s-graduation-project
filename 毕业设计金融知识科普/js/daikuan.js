/*
 * 文件名：daikuan.js
 * 功能：金融科普网站贷款页（daikuan.html）的脚本
 *       公共功能（返回顶部、导航高亮）+ 月供试算器（等额本息与等额本金两种方式切换并分别计算）
 * 作者：赵志浩　　日期：2026年
 * 网页公用
 */


/* ==================== 整个文件都能用的变量 ==================== */
/* 下面三个变量写在所有函数的外面，作用范围是整个文件，
   所以文件里任何一个函数都能直接读到它们、改它们。
   把它们放在这里是为了"记住状态"：比如按钮现在是不是亮着，
   要留到下一次滚动时还能拿来比较，不能每次重新判断。 */


/* 返回顶部动画的定时器编号。setInterval 每开一轮就会给一个编号，
   有了这个编号，才能在下一轮开始前把上一轮停掉，
   否则连点几下按钮，好几个定时器一起跑，页面会猛地弹上去。 */
var gundongDingShiQi = null;


/* 返回顶部按钮本身。造好以后存在这儿，后面滚动时直接用，
   不用每次都去页面里重新找一遍元素。 */
var fanhuiAnniu = null;


/* 按钮这会儿是不是已经显示出来了。
   存这个是为了做比较：只有"该不该显示"和"现在是不是显示"不一样时才动样式，
   状态没变就什么也不做，滚动起来才不卡。 */
var anniuYijingXianshi = false;


/* ==========================================================
   第一部分：公共功能（返回顶部按钮、导航栏当前项高亮）
   ========================================================== */
/* 这两件事每一页都要做，所以写在公共文件里，14 个内容页都能用上，
   不用每页各写一遍。 */


/* -------------------- 1.1 返回顶部按钮 -------------------- */


/* 造一个返回顶部按钮。
   页面上原本没有这个按钮，是脚本自己凭空造出来的：
   先建一个 div，给它起好类名（样子交给 CSS 去管），写好上面的字，
   挂到页面的最末尾，再给它绑上点击动作。 */
function chuangjianDingbuAnniu() {

    var anniu = document.createElement("div");  // 新建一个 div，当作按钮来用
    anniu.className = "huidaodingbu";           // 起类名，长什么样由 CSS 决定
    anniu.innerHTML = "返回<br>顶部";           // 按钮上的四个字，中间用 <br> 断成两行

    // 把这个新元素挂到页面末尾。不挂上去，它只是内存里的一个对象，用户在页面上看不见
    document.body.appendChild(anniu);

    // 存进外面的变量，以后滚动时直接拿它来改样式，不用再找一次
    fanhuiAnniu = anniu;

    // 绑上点击动作：一点就往页面顶部滚
    anniu.onclick = function () {
        pinghuaGundaoDingbu();
    };
}


/* 平滑地滚回页面顶部。
   浏览器自带的"跳回顶部"是一下子蹦上去，太生硬，所以自己做一个小动画：
   每 15 毫秒挪一小段，而且每次只挪"还剩的距离"的八分之一，
   所以离顶部越近挪得越少，看起来就是先快后慢，最后轻轻停下。 */
function pinghuaGundaoDingbu() {

    // 如果上一轮的动画还在跑，先停掉，否则连点几下会越滚越快
    if (gundongDingShiQi) {
        clearInterval(gundongDingShiQi);
    }

    gundongDingShiQi = setInterval(function () {

        // 现在是滚到了哪个位置。老浏览器和新浏览器把这个数存在两个不同的地方，
        // 用 || 取"有值的那个"：前一个取不到（是 0 或不存在）就用后一个
        var dangqianJuli = document.documentElement.scrollTop || document.body.scrollTop;

        // 这一步挪多远：剩下的距离除以 8，再向上取整，保证至少挪 1px
        var buchang = Math.ceil(dangqianJuli / 8);

        if (dangqianJuli > 0) {
            // 还没到顶，往上挪一步。两个地方都写一遍，哪个管用就哪个生效
            document.documentElement.scrollTop = dangqianJuli - buchang;
            document.body.scrollTop = dangqianJuli - buchang;
        } else {
            // 已经到顶了，把定时器停掉，不然它会一直空转
            clearInterval(gundongDingShiQi);
            gundongDingShiQi = null;
        }
    }, 15);
}


/* 盯着页面的滚动。
   滚过一屏（也就是往下翻了一整屏）就把返回顶部按钮亮出来，
   滚回去又把它收掉。这样按钮平时不碍事，需要的时候才出现。 */
function jiantingGundong() {

    window.onscroll = function () {

        // 页面现在滚了多远
        var gundongJuli = document.documentElement.scrollTop || document.body.scrollTop;

        // 窗口本身有多高，也就是"一屏"是多高
        var yipingGaodu = document.documentElement.clientHeight;

        // 按钮要是还没造好，就先什么都不做，免得报错
        if (!fanhuiAnniu) {
            return;
        }

        // 算一下这会儿该不该显示：滚过的距离超过一屏，就该显示了
        var yinggaiXianshi = gundongJuli > yipingGaodu;

        // 只有"该显示"和"现在正在显示"不一样，才去改样式。
        // 每滚一下都改一遍样式，页面会一卡一卡的
        if (yinggaiXianshi !== anniuYijingXianshi) {

            // 先把这次的状态记下来，下次滚动才有得比
            anniuYijingXianshi = yinggaiXianshi;

            if (yinggaiXianshi) {
                // 加上 xianshi 这个类名，按钮从透明慢慢浮出来
                fanhuiAnniu.className = "huidaodingbu xianshi";
            } else {
                // 去掉类名，按钮又慢慢淡下去
                fanhuiAnniu.className = "huidaodingbu";
            }
        }
    };
}


/* -------------------- 1.2 导航栏当前项高亮 -------------------- */


/* 导航栏高亮。
   15 个页面共用同一个导航栏，没法在 HTML 里手工把"当前页"标出来
   （每个页面都要标一次，容易漏）。所以改成让脚本自己看：
   现在打开的是哪个文件，就把导航里指向它的那一项点亮。 */
function gaoliangDaohang() {

    // 当前页面的完整路径，比如 /毕业设计/jijin.html
    var lujing = window.location.pathname;

    // 从最后一个斜杠后面截下来，剩下的就是文件名，比如 jijin.html
    var wenjianming = lujing.substring(lujing.lastIndexOf("/") + 1);

    // 如果文件名是空的（说明直接进的目录，没写具体页面），就当成首页
    if (wenjianming === "") {
        wenjianming = "shouye.html";
    }

    // 把导航栏里所有的链接一次性取出来，放进一个类似数组的清单
    var suoyouLianjie = document.querySelectorAll(".daohang a");

    // 挨个过一遍。这里用最普通的 for 循环，所有浏览器都认，不用管新语法
    for (var i = 0; i < suoyouLianjie.length; i++) {

        // 这个链接指向哪个文件
        var lianjieDizhi = suoyouLianjie[i].getAttribute("href");

        // 指向的和当前打开的是同一个文件，说明它就是当前页
        if (lianjieDizhi === wenjianming) {

            // 给它加上 dangqian 这个类名，CSS 里已经写好了金色高亮的样子
            suoyouLianjie[i].className = "dangqian";
        }
    }
}


/* ==========================================================
   第二部分：房贷月供试算器（等额本息 / 等额本金）
   ========================================================== */
/* 本页独有功能：一个"房贷月供试算器"——填贷款金额、年利率、年限点试算，
   上面两个选项卡还能在"等额本息""等额本金"之间切，各算一套结果。 */


/* -------------------- 2.1 本页变量 -------------------- */

/* 反复要用的元素先存进变量，省得每次算都去页面里重新找 */
var daikuanJine = null;     // 贷款金额输入框（单位：万元）
var daikuanLilv = null;     // 年利率输入框
var daikuanNianxian = null; // 贷款年限输入框

/* 结果输出区块 */
var yuegongJieguo = null;

/* 两个选项卡（"等额本息" / "等额本金" 那两个 <a>） */
var tabDengxi = null;
var tabDengjin = null;

/* 现在选的是哪种还款方式：dengxi 等额本息，dengjin 等额本金 */
var dangqianMoshi = "dengxi";


/* -------------------- 2.2 核心计算函数 -------------------- */

/* 算月供：金额、利率、年限都填对了，就按当前方式算出月供和利息写进结果区 */
function jisuanYuegong() {

    // 输入框里的字转成数字
    var jineWan = parseFloat(daikuanJine.value);
    var nianLilv = parseFloat(daikuanLilv.value);
    var nianxian = parseFloat(daikuanNianxian.value);

    // 有一项不是数字或不是正数，就提示重填
    if (isNaN(jineWan) || isNaN(nianLilv) || isNaN(nianxian) || jineWan <= 0 || nianLilv <= 0 || nianxian <= 0) {
        yuegongJieguo.innerHTML = "请把贷款金额、年利率和贷款年限都填写成大于 0 的数字。";
        return;
    }

    // 填的是万元，先换成元再算
    var benjin = jineWan * 10000;

    // 年利率换月利率：先除 100 再除 12
    var yuelilv = nianLilv / 100 / 12;

    // 年数换算成月数
    var yueshu = nianxian * 12;

    // 两种算法都要用的数，先都摆在这儿
    var yuegong = 0;
    var shouyueYuegong = 0;
    var moyueYuegong = 0;
    var zonghuan = 0;
    var zonglixi = 0;

    // 一句说明，告诉用户这结果是怎么来的
    var shuoming = "";

    if (dangqianMoshi === "dengxi") {

        // ---------- 等额本息 ----------

        // 循环乘出 (1+月利率) 的月数次方
        var yinshu = 1;
        for (var i = 0; i < yueshu; i++) {
            yinshu = yinshu * (1 + yuelilv);
        }

        // 月供 = 本金 × 月利率 × yinshu ÷ (yinshu − 1)
        yuegong = benjin * yuelilv * yinshu / (yinshu - 1);

        // 月供不变，还款总额 = 月供 × 月数
        zonghuan = yuegong * yueshu;

        // 利息总额 = 还款总额 − 本金
        zonglixi = zonghuan - benjin;

        shuoming = "等额本息：每月还款额固定为 " + yuegong.toFixed(2) + " 元。";

        yuegongJieguo.innerHTML =
            "每月月供：<strong>" + yuegong.toFixed(2) + " 元</strong><br>" +
            "还款总额：<strong>" + zonghuan.toFixed(2) + " 元</strong><br>" +
            "支付利息：<strong>" + zonglixi.toFixed(2) + " 元</strong><br>" +
            "（共 " + yueshu + " 期，每期金额相同）";

    } else {

        // ---------- 等额本金 ----------

        // 每月还的本金固定 = 本金 ÷ 月数
        var meiqiBenjin = benjin / yueshu;

        // 首月利息按全部本金算，所以首月月供最高
        shouyueYuegong = meiqiBenjin + benjin * yuelilv;

        // 末月只剩最后一份本金计息，所以月供最低
        moyueYuegong = meiqiBenjin + meiqiBenjin * yuelilv;

        // 利息总额 = 本金 × 月利率 × (月数 + 1) ÷ 2
        zonglixi = benjin * yuelilv * (yueshu + 1) / 2;

        // 还款总额 = 本金 + 利息总额
        zonghuan = benjin + zonglixi;

        // 平均到每月多少，方便和等额本息比一比
        yuegong = zonghuan / yueshu;

        shuoming = "等额本金：首月最多、之后逐月递减。";

        yuegongJieguo.innerHTML =
            "首月月供：<strong>" + shouyueYuegong.toFixed(2) + " 元</strong><br>" +
            "末月月供：<strong>" + moyueYuegong.toFixed(2) + " 元</strong><br>" +
            "还款总额：<strong>" + zonghuan.toFixed(2) + " 元</strong><br>" +
            "支付利息：<strong>" + zonglixi.toFixed(2) + " 元</strong><br>" +
            "（共 " + yueshu + " 期，" + shuoming + "）";
    }
}


/* -------------------- 2.3 切换还款方式 -------------------- */

/* 换还款方式：记下选的是哪种，换两个选项卡的样式，再重算一遍 */
function qiehuanMoshi(moshi) {

    dangqianMoshi = moshi;

    if (moshi === "dengxi") {
        tabDengxi.className = "on";
        tabDengjin.className = "";
    } else {
        tabDengxi.className = "";
        tabDengjin.className = "on";
    }

    // 方式变了，重新算一遍
    jisuanYuegong();
}


/* -------------------- 2.4 试算器初始化 -------------------- */

/* 初始化：取到输入框、结果区、按钮和两个选项卡，绑好事件，开页面先算一次 */
function chushihuaYuegong() {

    daikuanJine = document.getElementById("daikuanjine");
    daikuanLilv = document.getElementById("daikuanlilv");
    daikuanNianxian = document.getElementById("daikuannianxian");
    yuegongJieguo = document.getElementById("yuegongjieguo");
    tabDengxi = document.getElementById("tabdengxi");
    tabDengjin = document.getElementById("tabdengjin");

    var anniu = document.getElementById("yuegonganniu");

    // 没这个按钮就直接结束，免得绑事件时报错
    if (!anniu) {
        return;
    }

    // 计算按钮
    anniu.onclick = jisuanYuegong;

    // 两个选项卡：点哪个就切到哪种还款方式
    tabDengxi.onclick = function () {
        qiehuanMoshi("dengxi");
    };

    tabDengjin.onclick = function () {
        qiehuanMoshi("dengjin");
    };

    // 打开页面先按默认方式算一次
    dangqianMoshi = "dengxi";
    jisuanYuegong();
}


/* ==========================================================
   第三部分：统一初始化
   ========================================================== */

/* 页面（含图片）全部加载完后依次执行：建返回顶部按钮 → 监听滚动 → 高亮导航 → 本页功能 */
function chushihua() {
    chuangjianDingbuAnniu();    // 第一步：创建返回顶部按钮
    jiantingGundong();          // 第二步：监听滚动，控制按钮显隐
    gaoliangDaohang();          // 第三步：高亮当前页面对应的导航项
    chushihuaYuegong();           // 第四步：初始化月供试算器
}

// 页面加载完成后自动执行初始化函数
window.onload = chushihua;
