/*
 * 文件名：guanyuwomen.js
 * 功能：金融科普网站关于我们页（guanyuwomen.html）的脚本
 *       公共功能（返回顶部、导航高亮）+ 留言板表单验证（失去焦点即时校验 + 提交时统一校验）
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


/* ========== 第二部分：留言板表单验证 ==========
   查姓名、邮箱、留言字数，都过了才弹确认框；本站没后台，提交被拦下 */


/* ---------- 2.1 本页变量：常用的元素先存一份 ---------- */

/* 三个控件：姓名框、邮箱框、留言多行框 */
var xingmingShuru = null;
var youxiangShuru = null;
var liuyanWenben = null;

/* 三条红字提示：在各自字段下面，平时藏着 */
var xingmingTishi = null;
var youxiangTishi = null;
var liuyanTishi = null;

/* 字数提示："已输入 X 个字" */
var liuyanJishu = null;


/* ---------- 2.2 帮忙的小函数 ---------- */

/* 去头尾空格：只敲空格不算填了内容，不然白查 */
function quKongge(wenben) {

    while (wenben.length > 0 && wenben.substring(0, 1) === " ") {
        wenben = wenben.substring(1);
    }

    while (wenben.length > 0 && wenben.substring(wenben.length - 1) === " ") {
        wenben = wenben.substring(0, wenben.length - 1);
    }

    return wenben;
}


/* 统一改样子：通过就绿框，不通过就红框加提示，三个字段都调它 */
function shezhiZhuangtai(shuru, jichuLei, tishi, tongguo, wenzi) {

    if (tongguo) {

        // 通过了：边框变绿，提示继续藏着
        shuru.className = jichuLei + " zhengque";
        tishi.className = "liuyan-tishi";
    } else {

        // 没通过：边框变红，提示露出来并写上原因
        shuru.className = jichuLei + " cuowu";
        tishi.className = "liuyan-tishi xianshi";
        tishi.innerHTML = wenzi;
    }
}


/* ---------- 2.3 三个字段的检查函数 ---------- */

/* 查姓名：去掉首尾空格后还有字，就算填了 */
function yanzhengXingming() {

    var neirong = quKongge(xingmingShuru.value);
    var tongguo = neirong.length > 0;

    shezhiZhuangtai(xingmingShuru, "liuyan-shuru", xingmingTishi, tongguo, "姓名不能为空");

    return tongguo;
}


/* 查邮箱：有 @、@ 后面有 .、. 后面还有字，三条都中才算对 */
function yanzhengYouxiang() {

    var neirong = quKongge(youxiangShuru.value);
    var tongguo = true;
    var tishiWenzi = "";

    // 先找 @
    var atWeizhi = neirong.indexOf("@");

    if (atWeizhi < 1) {

        // 没 @ 或 @ 打头，都算没填对
        tongguo = false;
        tishiWenzi = "邮箱地址不能为空";
    } else {

        // 再从 @ 后面接着找 .
        var dianWeizhi = neirong.indexOf(".", atWeizhi);

        if (dianWeizhi <= atWeizhi + 1) {

            // 没 . 或 . 紧贴着 @，中间缺域名
            tongguo = false;
            tishiWenzi = "邮箱地址格式不正确，例如：example@qq.com";
        } else if (dianWeizhi === neirong.length - 1) {

            // . 落在最后一位，后面缺后缀
            tongguo = false;
            tishiWenzi = "邮箱地址不完整，请在 . 后面补上域名后缀";
        }
    }

    shezhiZhuangtai(youxiangShuru, "liuyan-shuru", youxiangTishi, tongguo, tishiWenzi);

    return tongguo;
}


/* 查留言：不能空着，也不少于 10 个字，差几个就直说差几个 */
function yanzhengLiuyan() {

    var neirong = quKongge(liuyanWenben.value);
    var tongguo = true;
    var tishiWenzi = "";

    if (neirong.length === 0) {

        tongguo = false;
        tishiWenzi = "留言内容不能为空";
    } else if (neirong.length < 10) {

        tongguo = false;
        tishiWenzi = "留言内容不能少于 10 个字，还需要再补充 " + (10 - neirong.length) + " 个字";
    }

    shezhiZhuangtai(liuyanWenben, "liuyan-wenben", liuyanTishi, tongguo, tishiWenzi);

    return tongguo;
}


/* 数字数：每敲一下就把"已输入 X 个字"更新一遍 */
function tongjiZishu() {

    var zishu = quKongge(liuyanWenben.value).length;

    liuyanJishu.innerHTML = "已输入 " + zishu + " 个字（不少于 10 个字）";
}


/* ---------- 2.4 提交处理 ---------- */

/* 清空表单：三个框的字抹掉，红绿边框和提示都退回原样 */
function chongzhiBiaodan() {

    // 三个框里填的字清掉
    xingmingShuru.value = "";
    youxiangShuru.value = "";
    liuyanWenben.value = "";

    // 边框退回默认颜色
    xingmingShuru.className = "liuyan-shuru";
    youxiangShuru.className = "liuyan-shuru";
    liuyanWenben.className = "liuyan-wenben";

    // 三条红字都藏起来
    xingmingTishi.className = "liuyan-tishi";
    youxiangTishi.className = "liuyan-tishi";
    liuyanTishi.className = "liuyan-tishi";

    // 字数重新数一遍，回到 0 个字
    tongjiZishu();
}


/* 点提交：三个字段一起查，全过了弹框问一句再清空，最后交回 false 拦住真提交 */
function tijiaoBiaodan() {

    // 三个都查一遍，问题一次全提示出来
    var xingmingTongguo = yanzhengXingming();
    var youxiangTongguo = yanzhengYouxiang();
    var liuyanTongguo = yanzhengLiuyan();

    // 有一个没过就停，不往下走
    if (!xingmingTongguo || !youxiangTongguo || !liuyanTongguo) {
        return false;
    }

    // 全过了，弹框问一句
    if (confirm("确认提交您的留言吗？")) {

        alert("感谢您的留言！");

        // 确定了就把表单清空
        chongzhiBiaodan();
    }

    // 一律交回 false，浏览器就不真提交
    return false;
}


/* ---------- 2.5 打开页面先备好 ---------- */

/* 初始化：拿到表单和各提示，光标离开框时才查，开页面先数一次字数 */
function chushihuaYanZheng() {

    xingmingShuru = document.getElementById("xingming");
    youxiangShuru = document.getElementById("youxiang");
    liuyanWenben = document.getElementById("liuyanneirong");

    xingmingTishi = document.getElementById("xingmingtishi");
    youxiangTishi = document.getElementById("youxiangtishi");
    liuyanTishi = document.getElementById("liuyanneirongtishi");
    liuyanJishu = document.getElementById("liuyanjishu");

    var biaodan = document.getElementById("liuyanbiao");

    // 没这个表单就直接结束，免得报错
    if (!biaodan) {
        return;
    }

    // 光标离开某个框的时候才查，不边打边报错
    xingmingShuru.onblur = yanzhengXingming;
    youxiangShuru.onblur = yanzhengYouxiang;
    liuyanWenben.onblur = yanzhengLiuyan;

    // 打字的时候字数跟着变
    liuyanWenben.onkeyup = tongjiZishu;

    // 提交时一起查，交回 false 就不真提交
    biaodan.onsubmit = tijiaoBiaodan;

    // 先数一次，提示里显示 0 个字
    tongjiZishu();
}


/* ==========================================================
   第三部分：统一初始化
   ========================================================== */

/* 页面（含图片）全部加载完后依次执行：建返回顶部按钮 → 监听滚动 → 高亮导航 → 本页功能 */
function chushihua() {
    chuangjianDingbuAnniu();    // 第一步：创建返回顶部按钮
    jiantingGundong();          // 第二步：监听滚动，控制按钮显隐
    gaoliangDaohang();          // 第三步：高亮当前页面对应的导航项
    chushihuaYanZheng();          // 第四步：初始化留言板表单验证
}

// 页面加载完成后自动执行初始化函数
window.onload = chushihua;
