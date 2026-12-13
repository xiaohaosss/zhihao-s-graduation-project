/*
 * 文件名：baoxian.js
 * 功能：金融科普网站保险页（baoxian.html）的脚本
 *       公共功能（返回顶部、导航高亮）+ 保障需求自测（选择家庭情况后给出险种配置建议）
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
   第二部分：保障需求小自测
   ========================================================== */
/* 只管保险页右边那个"小自测"：选三个下拉框、点按钮，拼一段建议写进结果区。不联网。 */


/* -------------------- 2.1 本页变量 -------------------- */

/* 三个下拉框：年龄段、家庭负担、已配置的保险 */
var jieduanXuan = null;
var fudanXuan = null;
var yishenXuan = null;

/* 建议输出区块：最下方那个显示结果的 div */
var ziceJieguo = null;


/* -------------------- 2.2 生成建议 -------------------- */

/* 生成建议：看三个下拉框选了什么，拼一段配置建议写进结果区 */
function shengchengJianyi() {

    // 三个下拉框现在选的是什么
    var jieduan = jieduanXuan.value;
    var fudan = fudanXuan.value;
    var yishen = yishenXuan.value;

    // 建议文字先攒成空字符串
    var jianyi = "";

    // 第一条：意外险，便宜、保额高，谁都该配
    jianyi = jianyi + "<strong>1. 意外险：</strong>建议优先配置。一年几百元就能获得几十万元保额，是性价比最高的险种。<br>";

    // 第二条：医疗和重疾，看年龄段分三种说法
    if (jieduan === "qingnian") {
        jianyi = jianyi + "<strong>2. 医疗险 + 重疾险：</strong>这个年龄段投保保费最低、核保最容易通过，建议尽早配置百万医疗险，并附加一份定期重疾险。<br>";
    } else if (jieduan === "zhongnian") {
        jianyi = jianyi + "<strong>2. 医疗险 + 重疾险：</strong>这个阶段是家庭责任最重的时期，建议医疗险和重疾险都要配足，重疾险保额最好覆盖 3 到 5 年的家庭开支。<br>";
    } else {
        jianyi = jianyi + "<strong>2. 医疗险 + 防癌险：</strong>这个年龄段保费明显上升、健康核保也更严格，建议优先配置医疗险；如果因健康问题无法投保重疾险，可以考虑防癌险作为替代。<br>";
    }

    // 第三条：寿险，看家里负担重不重
    if (fudan === "wu") {
        jianyi = jianyi + "<strong>3. 寿险：</strong>目前没有房贷和赡养压力，可以暂缓配置，把预算优先放在医疗和意外保障上。<br>";
    } else if (fudan === "zhong") {
        jianyi = jianyi + "<strong>3. 寿险：</strong>建议配置定期寿险，保额至少覆盖未还清的房贷余额，避免意外发生时把债务留给家人。<br>";
    } else {
        jianyi = jianyi + "<strong>3. 寿险：</strong>家庭责任较重，强烈建议配置定期寿险，保额参考“房贷余额 + 子女教育费用 + 5 年家庭开支”来估算。<br>";
    }

    // 第四条：看已经买了什么，再提醒一句
    if (yishen === "meiyou") {
        jianyi = jianyi + "<strong>4. 基础提醒：</strong>建议先确认是否已参加城乡居民医保或职工医保，商业保险应当作为医保的补充，两者搭配才完整。";
    } else if (yishen === "yiliao") {
        jianyi = jianyi + "<strong>4. 基础提醒：</strong>已经有了医保，接下来重点是补上医保不报销的部分——自费药、进口耗材和收入损失，这正是医疗险和重疾险的用武之地。";
    } else {
        jianyi = jianyi + "<strong>4. 基础提醒：</strong>已有商业保险，建议每年做一次“保单体检”，核对保额是否还够用、受益人信息是否需要更新，避免重复投保。";
    }

    // 攒好的建议一次性写进结果区
    ziceJieguo.innerHTML = jianyi;
}


/* -------------------- 2.3 问卷初始化 -------------------- */

/* 初始化：按 id 取到三个下拉框、结果区和按钮，绑好点击，开页面先算一次 */
function chushihuaZice() {

    jieduanXuan = document.getElementById("jieduan");
    fudanXuan = document.getElementById("fudan");
    yishenXuan = document.getElementById("yishen");
    ziceJieguo = document.getElementById("zicejieguo");

    var anniu = document.getElementById("ziceanniu");

    if (!anniu) {
        return;
    }

    // 点按钮就重新算一次
    anniu.onclick = shengchengJianyi;

    // 先按默认选项算一次，一进来就有东西看
    shengchengJianyi();
}


/* ==========================================================
   第三部分：统一初始化
   ========================================================== */

/* 页面（含图片）全部加载完后依次执行：建返回顶部按钮 → 监听滚动 → 高亮导航 → 本页功能 */
function chushihua() {
    chuangjianDingbuAnniu();    // 第一步：创建返回顶部按钮
    jiantingGundong();          // 第二步：监听滚动，控制按钮显隐
    gaoliangDaohang();          // 第三步：高亮当前页面对应的导航项
    chushihuaZice();              // 第四步：初始化保障需求自测问卷
}

// 页面加载完成后自动执行初始化函数
window.onload = chushihua;
