/*
 * 文件名：shouye.js
 * 功能：金融科普网站首页（shouye.html）的脚本
 *       第一部分 公共功能；第二部分 首页轮播图；第三部分 统一初始化
 * 作者：赵志浩    日期：2026年
 * 说明：全用 ES5 手写，不上框架和库；效果全交给 CSS3，JS 只管加、去类名
 */


/* ==================== 整个文件都能用的变量 ==================== */
/* 会反复用的值先存进变量，省得每次都去页面里重新找 */

/* ---- 公共功能用到的变量 ---- */

/* 平滑滚动（返回顶部）的定时器编号，要停的时候靠它找到那个定时器 */
var gundongDingShiQi = null;

/* 返回顶部按钮：做好后存在这儿，滚动时直接拿来用，不用反复去页面里找 */
var fanhuiAnniu = null;

/* 按钮上次是不是显示着。滚动一秒要触发几十次，状态真变了才改样式，不然页面会卡 */
var anniuYijingXianshi = false;

/* ---- 轮播图用到的变量 ---- */

/* 现在显示的是第几张，从 0 开始数 */
var dangqianSuoyin = 0;

/* 自动播放的定时器编号 */
var lunboDingShiQi = null;

/* 一共多少张图片 */
var tupianZongshu = 0;

/* 所有幻灯片（那些 li） */
var suoyouHuandengpian = null;

/* 所有小圆点（那些 li） */
var suoyouYuandian = null;

/* 轮播图外层容器，用来接鼠标移入、移出 */
var lunboRongqi = null;


/* ==========================================================
   第一部分：公共功能
   ========================================================== */

/* -------------------- 1.1 返回顶部按钮 -------------------- */

/* 做一个“返回顶部”按钮：用 JS 现造一个，写一次全站都能用，不用每页复制 */
function chuangjianDingbuAnniu() {

    var anniu = document.createElement("div");  // 造个 div 当按钮
    anniu.className = "huidaodingbu";           // 加类名，样子交给 CSS
    anniu.innerHTML = "返回<br>顶部";           // 按钮上的字，<br> 分成两行

    // 挂到页面最后才会显示
    document.body.appendChild(anniu);

    // 存起来，滚动时直接用
    fanhuiAnniu = anniu;

    // 点一下就慢慢滚回顶部
    anniu.onclick = function () {
        pinghuaGundaoDingbu();
    };
}


/* 慢慢滚回顶部：每 15 毫秒挪一小步，越近走得越慢，到顶就停 */
function pinghuaGundaoDingbu() {

    // 旧定时器先清掉，免得连点几下叠出好几个
    if (gundongDingShiQi) {
        clearInterval(gundongDingShiQi);
    }

    gundongDingShiQi = setInterval(function () {

        // 离顶部多远：新旧浏览器取值位置不同，用 || 挑有值的那个
        var dangqianJuli = document.documentElement.scrollTop || document.body.scrollTop;

        // 这一步挪剩下的 1/8，往上取整，越近步越小
        var buchang = Math.ceil(dangqianJuli / 8);

        if (dangqianJuli > 0) {
            // 还没到顶就往上挪一步
            document.documentElement.scrollTop = dangqianJuli - buchang;
            document.body.scrollTop = dangqianJuli - buchang;
        } else {
            // 到顶了：停掉定时器，收工
            clearInterval(gundongDingShiQi);
            gundongDingShiQi = null;
        }
    }, 15);
}


/* 盯着滚动：过一屏就显示按钮，只换类名，淡入淡出交给 CSS */
function jiantingGundong() {

    window.onscroll = function () {

        // 离顶部多远
        var gundongJuli = document.documentElement.scrollTop || document.body.scrollTop;

        // 一屏有多高
        var yipingGaodu = document.documentElement.clientHeight;

        // 按钮还没建好就先结束
        if (!fanhuiAnniu) {
            return;
        }

        // 过一屏就该显示
        var yinggaiXianshi = gundongJuli > yipingGaodu;

        // 状态变了才改样式，没变不动
        if (yinggaiXianshi !== anniuYijingXianshi) {

            // 记下新状态，下次好比较
            anniuYijingXianshi = yinggaiXianshi;

            if (yinggaiXianshi) {
                // 加上 xianshi，淡入
                fanhuiAnniu.className = "huidaodingbu xianshi";
            } else {
                // 去掉 xianshi，淡出
                fanhuiAnniu.className = "huidaodingbu";
            }
        }
    };
}


/* -------------------- 1.2 导航栏当前项高亮 -------------------- */

/* 高亮导航：拿当前页文件名去比链接地址，对上了就加 dangqian */
function gaoliangDaohang() {

    // 当前页面的完整路径
    var lujing = window.location.pathname;

    // 最后一个斜杠后面那段就是文件名
    var wenjianming = lujing.substring(lujing.lastIndexOf("/") + 1);

    // 直接开目录时文件名为空，按首页算
    if (wenjianming === "") {
        wenjianming = "shouye.html";
    }

    // 取出导航栏所有链接
    var suoyouLianjie = document.querySelectorAll(".daohang a");

    // ES5 就用最基础的 for 循环
    for (var i = 0; i < suoyouLianjie.length; i++) {

        // 这个链接指向哪
        var lianjieDizhi = suoyouLianjie[i].getAttribute("href");

        // 对上了就是当前页
        if (lianjieDizhi === wenjianming) {

            // 加高亮类名，CSS 会在下面划金线
            suoyouLianjie[i].className = "dangqian";
        }
    }
}


/* ==========================================================
   第二部分：首页轮播图
   ========================================================== */

/* -------------------- 2.1 核心切换函数 -------------------- */

/* 切到第 suoyin 张：先全部清空，再给目标加 on，淡入淡出交给 CSS */
function qiehuanTupian(suoyin) {

    // 先把幻灯片和圆点全清空
    for (var i = 0; i < tupianZongshu; i++) {
        // 去掉 on，淡出
        suoyouHuandengpian[i].className = "lunbo-item";
        // 圆点也去掉高亮
        suoyouYuandian[i].className = "";
    }

    // 目标那张加上 on
    suoyouHuandengpian[suoyin].className = "lunbo-item on";
    suoyouYuandian[suoyin].className = "on";

    // 记下当前是第几张
    dangqianSuoyin = suoyin;
}


/* 下一张：编号加 1，已经到最后一张就回到第 0 张 */
function xiayizhang() {

    // 往后挪一张
    var mubiaoSuoyin = dangqianSuoyin + 1;

    // 到末尾就回第 0 张
    if (mubiaoSuoyin >= tupianZongshu) {
        mubiaoSuoyin = 0;
    }

    // 切过去
    qiehuanTupian(mubiaoSuoyin);
}


/* 上一张：编号减 1，减到 -1 说明当前是第一张，就跳到最后一张 */
function shangyizhang() {

    // 往前挪一张
    var mubiaoSuoyin = dangqianSuoyin - 1;

    // 已是第一张就跳到最后一张
    if (mubiaoSuoyin < 0) {
        mubiaoSuoyin = tupianZongshu - 1;
    }

    // 切过去
    qiehuanTupian(mubiaoSuoyin);
}


/* -------------------- 2.2 自动播放控制 -------------------- */

/* 开始自动播放：每 3 秒切下一张；先清掉旧定时器，免得越开越快 */
function kaishiLunbo() {

    // 旧定时器先清掉，免得越跑越快
    if (lunboDingShiQi) {
        clearInterval(lunboDingShiQi);
    }

    // 每 3 秒切一张
    lunboDingShiQi = setInterval(xiayizhang, 3000);
}


/* 停止自动播放：清掉定时器，再把编号清空 */
function tingzhiLunbo() {

    // 停掉定时器
    clearInterval(lunboDingShiQi);

    // 清空标记，表示没在跑
    lunboDingShiQi = null;
}


/* -------------------- 2.3 事件绑定 -------------------- */

/* 绑事件：箭头点击切换，圆点点谁切谁，鼠标进出暂停和继续 */
function bangdingLunboShijian() {

    // 左右箭头
    document.getElementById("shangyi").onclick = shangyizhang;
    document.getElementById("xiayi").onclick = xiayizhang;

    // 小圆点
    for (var i = 0; i < tupianZongshu; i++) {

        // 不能直接写 qiehuanTupian(i)：等真点的时候循环早跑完，i 只剩最后一个值
        // 所以先把编号存到圆点自己身上，点谁就用自己的
        suoyouYuandian[i].suoyin = i;

        // 点谁 this 就是谁
        suoyouYuandian[i].onclick = function () {
            // 用自己记的编号去切
            qiehuanTupian(this.suoyin);
        };
    }

    // 移进去暂停，移出来接着播
    lunboRongqi.onmouseover = tingzhiLunbo;
    lunboRongqi.onmouseout = kaishiLunbo;
}


/* -------------------- 2.4 轮播图初始化 -------------------- */

/* 轮播图初始化：没轮播图就收工，否则取元素、数张数、绑事件、开播 */
function chushihuaLunbo() {

    // 取轮播图容器
    lunboRongqi = document.getElementById("lunbo");

    // 没轮播图就结束
    if (!lunboRongqi) {
        return;
    }

    // 取出所有幻灯片和圆点
    suoyouHuandengpian = document.getElementById("lunboliebiao").getElementsByTagName("li");
    suoyouYuandian = document.getElementById("lunbodian").getElementsByTagName("li");

    // 数出一共几张
    tupianZongshu = suoyouHuandengpian.length;

    // 从第 0 张开始
    dangqianSuoyin = 0;

    // 绑好交互
    bangdingLunboShijian();

    // 开始播放
    kaishiLunbo();
}


/* ==========================================================
   第三部分：统一初始化
   ========================================================== */

/* 页面全部加载完再动手，元素都在了才不会找不到 */
function chushihua() {
    chuangjianDingbuAnniu();    // 第一步：创建返回顶部按钮
    jiantingGundong();          // 第二步：监听滚动，控制按钮显隐
    gaoliangDaohang();          // 第三步：高亮当前页面对应的导航项
    chushihuaLunbo();           // 第四步：初始化首页轮播图
}

// 页面加载完自动跑
window.onload = chushihua;
