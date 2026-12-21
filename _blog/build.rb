# encoding: UTF-8
# Builds /blog/ from _blog/posts.rb and adds the Blog links to index.html.
# Header, footer and styles are taken from index.html so they stay in sync.
# Run from anywhere:  ruby _blog/build.rb
require "cgi"
require "date"
require "fileutils"
require_relative "posts"

ROOT = File.expand_path("..", __dir__)
SITE = "https://cracktech.app"

def read(path) File.read(File.join(ROOT, path), encoding: "UTF-8") end
def write(path, text)
  full = File.join(ROOT, path)
  FileUtils.mkdir_p(File.dirname(full))
  File.write(full, text, encoding: "UTF-8")
end
def h(text) CGI.escapeHTML(text) end
def nice_date(iso) Date.parse(iso).strftime("%-d %b %Y") end

# Homepage: add the Blog links once.
home = read("index.html")
unless home.include?('href="/blog/"')
  home = home.sub(%r{(<li><a href="#faq">FAQ</a></li>\n)(\s*</ul>\s*</nav>)}) { "#{$1}        <li><a href=\"/blog/\">Blog</a></li>\n#{$2}" }
  home = home.sub(%r{(<a class="m" href="#faq">FAQ <span>05</span></a>\n)}) { "#{$1}    <a class=\"m\" href=\"/blog/\">Blog <span>06</span></a>\n" }
  home = home.sub(%r{<li><a href="#faq">FAQ</a></li></ul>}, '<li><a href="#faq">FAQ</a></li><li><a href="/blog/">Blog</a></li></ul>')
  abort "Could not add all Blog links to index.html" unless home.scan('href="/blog/"').size == 3
  write("index.html", home)
end

# Shared pieces, with same-page links pointed back at the homepage.
def relink(html)
  html.gsub('href="#top"', "\0TOP\0").gsub('href="#"', 'href="/"').gsub(/href="#([a-z])/, 'href="/#\1').gsub("\0TOP\0", 'href="#top"')
end
css = home[%r{<style>(.*?)</style>}m, 1]
favicon = home[/<link rel="icon"[^>]*>/]
base_header = relink(home[%r{<header id="top">.*?</header>}m])
# The header with one top-level page (Blog or Practice) marked as current.
header_for = lambda do |path, label|
  base_header.sub(%(<li><a href="#{path}">#{label}</a></li>), %(<li><a href="#{path}" class="active" aria-current="page">#{label}</a></li>))
             .sub(%(<a class="m" href="#{path}">), %(<a class="m" href="#{path}" aria-current="page">))
end
blog_header = header_for.call("/blog/", "Blog")
fabs = home[%r{<a id="mail-fab".*?</a>\s*<a id="wa-fab".*?</a>}m]
footer = relink(home[%r{<footer>.*?</footer>}m])
beacon = home[%r{<script defer src="https://static\.cloudflareinsights\.com.*?</script>}]
write("blog/site.css", css)
write("blog/blog.css", read("_blog/blog.css"))
write("blog/blog.js", read("_blog/blog.js"))
# Images stored with the site (e.g. covers not hosted on Medium's CDN)
Dir[File.join(ROOT, "_blog/images/*")].each { |f| FileUtils.mkdir_p(File.join(ROOT, "blog/images")); FileUtils.cp(f, File.join(ROOT, "blog/images", File.basename(f))) }

page = lambda do |title:, description:, path:, image: nil, type: "website", body:, header: blog_header, styles: [], scripts: []|
  og_image = image ? %(\n<meta property="og:image" content="#{h(image)}">) : ""
  <<~HTML
    <!DOCTYPE html>
    <html lang="en">
    <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>#{h(title)}</title>
    <meta name="description" content="#{h(description)}">
    <link rel="canonical" href="#{SITE}#{path}">
    <meta property="og:type" content="#{type}">
    <meta property="og:title" content="#{h(title)}">
    <meta property="og:description" content="#{h(description)}">
    <meta property="og:url" content="#{SITE}#{path}">#{og_image}
    <meta name="theme-color" content="#f6f3ec">
    <script>(function(){var r=document.documentElement,s=null;try{s=localStorage.getItem("ct-theme")}catch(e){}var d=s==="dark"||(s!=="light"&&!!window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches);if(d)r.dataset.theme="dark";var m=document.querySelector("meta[name=theme-color]");if(m)m.content=d?"#13150e":"#f6f3ec"})()</script>
    #{favicon}
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="/blog/site.css">
    <link rel="stylesheet" href="/blog/blog.css">#{styles.map { |href| %(\n<link rel="stylesheet" href="#{href}">) }.join}
    </head>
    <body>
    <a class="skip" href="#main">Skip to content</a>
    #{header}
    <main id="main">
    #{body}
    </main>
    #{fabs}
    #{footer}
    <script src="/blog/blog.js"></script>#{scripts.map { |src| %(\n<script src="#{src}"></script>) }.join}
    #{beacon}
    </body>
    </html>
  HTML
end

# A post's optional video: a YouTube link or 11-character video ID.
def youtube_id(post)
  return nil unless post[:youtube]
  id = post[:youtube][%r{(?:v=|youtu\.be/|embed/|shorts/|live/)([\w-]{11})}, 1] || post[:youtube]
  abort "Unrecognised YouTube link for #{post[:slug]}: #{post[:youtube]}" unless id.match?(/\A[\w-]{11}\z/)
  id
end

def meta(post)
  video = youtube_id(post) ? %(<span class="vid">▶ Video</span>) : ""
  %(<div class="post-meta"><span class="cat">#{h(post[:category])}</span><time datetime="#{post[:date]}">#{nice_date(post[:date])}</time><span>#{post[:minutes]} min read</span>#{video}</div>)
end

posts = POSTS.sort_by { |p| p[:date] }.reverse
categories = posts.map { |p| p[:category] }.uniq

# List page
filter_buttons = [%(<button class="filter" type="button" data-filter="all" aria-pressed="true">All<span>#{posts.size}</span></button>)] +
  categories.map { |c| %(<button class="filter" type="button" data-filter="#{h(c)}" aria-pressed="false">#{h(c)}<span>#{posts.count { |p| p[:category] == c }}</span></button>) }
cards = posts.map do |p|
  <<~HTML
    <a class="post-card" href="/blog/#{p[:slug]}/" data-category="#{h(p[:category])}">
      <img src="#{h(p[:image])}" alt="" width="1024" height="576" loading="lazy">
      <div class="post-body">
        #{meta(p)}
        <h2>#{h(p[:title])}</h2>
        <p>#{h(p[:teaser])}</p>
        <span class="post-more">Read summary →</span>
      </div>
    </a>
  HTML
end
write("blog/index.html", page.call(
  title: "Blog — Crack Tech",
  description: "Short, practical guides to system design and agentic AI interviews, from Crack Tech. Read the summary, then the full article on Medium.",
  path: "/blog/",
  body: <<~HTML
    <div class="wrap">
      <div class="blog-head">
        <div class="kicker">Blog</div>
        <h1>Learn how interviewers <em>think.</em></h1>
        <p class="lede">Practical guides to system design and agentic AI interviews. Start with the short summary, then read the full article on Medium.</p>
      </div>
      <div class="filters" role="group" aria-label="Filter by category">#{filter_buttons.join}</div>
      <div class="post-grid">
    #{cards.join}
      </div>
    </div>
  HTML
))

# One summary page per article
posts.each do |p|
  paragraphs = p[:summary].map { |s| "<p>#{h(s)}</p>" }.join("\n")
  points = p[:takeaways].map { |t| "<li><span>#{h(t)}</span></li>" }.join("\n")
  video = ""
  if (id = youtube_id(p))
    video = <<~HTML
      <section class="article-video" aria-label="Video walkthrough">
        <h2>Watch the walkthrough</h2>
        <div class="video"><iframe src="https://www.youtube-nocookie.com/embed/#{id}#{p[:video_start] ? "?start=#{Integer(p[:video_start])}" : ""}" title="#{h(p[:video_title] || p[:title])}" loading="lazy" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>
        #{p[:video_note] ? %(<p class="note">#{h(p[:video_note])}</p>) : ""}
      </section>
    HTML
  end
  write("blog/#{p[:slug]}/index.html", page.call(
    title: "#{p[:title]} — Crack Tech",
    description: p[:teaser],
    path: "/blog/#{p[:slug]}/",
    image: p[:image],
    type: "article",
    body: <<~HTML
      <div class="wrap">
        <article class="article">
          <a class="back" href="/blog/">← All articles</a>
          #{meta(p)}
          <h1>#{h(p[:title])}</h1>
          <img class="article-cover" src="#{h(p[:image])}" alt="" width="1024" height="576">
          <div class="article-summary">
      #{paragraphs}
          </div>
      #{video}    <section class="takeaways" aria-label="Key takeaways">
            <h2>Key takeaways</h2>
            <ul>
      #{points}
            </ul>
          </section>
          <div class="article-read">
            <a class="btn btn-primary" href="#{h(p[:medium])}" target="_blank" rel="noopener">Read the full article on Medium <span class="arr">→</span></a>
            <p class="note">#{p[:minutes]} min read. Opens in a new tab.</p>
          </div>
          <div class="article-cta">
            <h2>Preparing for interviews?</h2>
            <p>Talk through where you stand and what to work on next.</p>
            <a class="btn btn-outline" href="/#book">Book a free 15-min call</a>
          </div>
        </article>
      </div>
    HTML
  ))
end

# Practice page: content in _practice/sessions.js, app in _practice/practice.js (see CLAUDE.md).
require "digest"
if system("node --version > /dev/null 2>&1")
  system("node", File.join(ROOT, "_practice/check.js")) or abort "Fix _practice/sessions.js (see the message above)"
end
require "base64"
require "json"
ver = ->(text) { Digest::SHA1.hexdigest(text)[0, 8] }
# Hidden tests for the coding practice sets, base64-encoded so they aren't readable at a
# glance (they are not secret: anyone can decode them). Made by _practice/tests/generate.py.
FileUtils.rm_rf(File.join(ROOT, "practice/hidden"))
hidden = Dir[File.join(ROOT, "_practice/tests/hidden/*.json")].sort.map do |f|
  text = File.read(f, encoding: "UTF-8")
  JSON.parse(text) # fail the build on a broken file
  write("practice/hidden/#{File.basename(f, ".json")}.txt", Base64.strict_encode64(text) + "\n")
  text
end
# Test runners: loaded by practice.js as workers, with ?v= so updates aren't cached.
runner_paths = %w[runner-js.js runner-py.js harness.py judge.js].to_h do |f|
  text = read("_practice/#{f}")
  write("practice/#{f}", text)
  [f, "/practice/#{f}?v=#{ver.(text)}"]
end
practice_assets = %w[signup.css signup.js practice.css problems.js ai-problems.js assistant.js sessions.js practice.js].to_h do |f|
  text = read("_practice/#{f}")
  if f == "practice.js"
    %w[runner-js.js runner-py.js harness.py].each do |r|
      abort "practice.js: no \"/practice/#{r}\" path to version" unless text.include?(%("/practice/#{r}"))
      text = text.sub(%("/practice/#{r}"), %("#{runner_paths[r]}"))
    end
    text = text.sub('hiddenV: ""', %(hiddenV: "#{ver.(hidden.join)}"))
  end
  write("practice/#{f}", text)
  [f, "/practice/#{f}?v=#{ver.(text)}"]
end
practice_assets["judge.js"] = runner_paths["judge.js"]
FileUtils.cp(File.join(ROOT, "_practice/og.png"), File.join(ROOT, "practice/og.png"))
write("practice/index.html", page.call(
  title: "Practice interviews — Crack Tech",
  description: "Free 45-minute interview practice: fifteen coding practice sets with runnable tests, six AI coding rounds, six system design rounds, three behavioral rounds, and Google Hiring Assessment and Amazon behavioral screening practice tests. Code in your language, draw your design, write or dictate your answers, then send them for review.",
  path: "/practice/",
  image: "#{SITE}/practice/og.png",
  header: header_for.call("/practice/", "Practice"),
  styles: [practice_assets["signup.css"], practice_assets["practice.css"]],
  scripts: [practice_assets["signup.js"], practice_assets["problems.js"], practice_assets["ai-problems.js"], practice_assets["judge.js"], practice_assets["assistant.js"], practice_assets["sessions.js"], practice_assets["practice.js"]],
  body: <<~HTML
    <div id="list">
      <div class="wrap">
        <div class="practice-head">
          <div class="kicker">Practice</div>
          <h1>Practise like it's <em>the real round.</em></h1>
          <p class="lede">45-minute sessions built like real interview rounds, free. Pick a group below, answer against the clock, then send your answers for review.</p>
          <ol class="psteps">
            <li><b>Pick a session</b><span>Each one follows a real 45-minute agenda.</span></li>
            <li><b>Answer against the clock</b><span>Type or dictate. Code in your language. Draw your design.</span></li>
            <li><b>Send it for review</b><span>Your answers are saved in this browser until you send them.</span></li>
          </ol>
        </div>
        <div id="tracks"></div>
        <noscript><p class="hint">The practice sessions need JavaScript. Please turn it on, or <a href="/#book">book a mock interview</a> instead.</p></noscript>
      </div>
    </div>
    <div id="work" hidden></div>
  HTML
))

# Culture-fit practice tests. Each has a question bank in _practice/culture-fit/ (questions.js for
# Google, amazon.js for Amazon) and shares the engine (culture-fit.js) and styles. key.js checks the
# questions and that each answer key (ANSWER-KEY.md, ANSWER-KEY-AMAZON.md) is up to date.
system("node", File.join(ROOT, "_practice/culture-fit/key.js"), "--check") or abort "Fix _practice/culture-fit (see the message above)"
cf_assets = %w[culture-fit.css culture-fit.js].to_h do |f|
  text = read("_practice/culture-fit/#{f}")
  write("practice/culture-fit/#{f}", text)
  [f, "/practice/culture-fit/#{f}?v=#{ver.(text)}"]
end
CULTURE_TESTS = [
  {
    src: "questions.js", dir: "culture-fit", minutes: 70, questions: 70,
    title: "Google Hiring Assessment practice test",
    description: "A free, unofficial Google Hiring Assessment practice test (about 70 minutes): 44 work-style statements, 12 most/least-like-me blocks and 14 workplace scenarios, scored in your browser with every answer explained.",
    h1: "Know how you <em>come across</em> before the real test.",
    lede: "Before your interview loop, Google may ask you to take its Hiring Assessment: a work-style questionnaire about how you work (“Googleyness”), separate from the coding rounds. This free, unofficial practice test is modelled on Google’s published values and follows the formats candidates describe: rate statements, pick what's most and least like you, and choose how you'd act in real workplace situations. You get a score, a values profile and every answer explained."
  },
  {
    src: "amazon.js", dir: "amazon-behavioral", minutes: 50, questions: 84,
    title: "Amazon behavioral screening practice test",
    description: "A free, unofficial Amazon behavioral screening practice test (about 50 minutes) covering all 16 Leadership Principles: 52 work-style statements, 16 most/least-like-me blocks and 16 work-simulation scenarios, scored in your browser with every answer explained.",
    h1: "Show the Leadership Principles <em>in how you work.</em>",
    lede: "Amazon screens every candidate against its 16 Leadership Principles, and its online assessment includes a work style survey and a work simulation built around them. This free, unofficial practice test covers all 16 principles in the same formats: rate statements, pick what's most and least like you, and choose how you'd act in everyday team situations. You get a score, a profile across the principles and every answer explained."
  }
]
CULTURE_TESTS.each do |t|
  q = read("_practice/culture-fit/#{t[:src]}")
  write("practice/#{t[:dir]}/questions.js", q)
  write("practice/#{t[:dir]}/index.html", page.call(
    title: "#{t[:title]} — Crack Tech",
    description: t[:description],
    path: "/practice/#{t[:dir]}/",
    image: "#{SITE}/practice/og.png",
    header: header_for.call("/practice/", "Practice"),
    styles: [practice_assets["signup.css"], cf_assets["culture-fit.css"]],
    scripts: [practice_assets["signup.js"], "/practice/#{t[:dir]}/questions.js?v=#{ver.(q)}", cf_assets["culture-fit.js"]],
    body: <<~HTML
      <section class="cf-hero">
        <div class="wrap">
          <a class="back" href="/practice/">← All practice sessions</a>
          <div class="kicker">#{t[:title]}</div>
          <h1>#{t[:h1]}</h1>
          <p class="lede">#{t[:lede]}</p>
          <div class="cf-stats"><span><b>~#{t[:minutes]}</b>minutes</span><span><b>3</b>sections</span><span><b>#{t[:questions]}</b>questions</span><span><b>Free</b>scored instantly</span></div>
        </div>
      </section>
      <section class="cf-main">
        <div class="wrap">
          <div id="cf-app"></div>
          <noscript><p class="hint">The test needs JavaScript. Please turn it on, or <a href="/#book">book a free call</a> instead.</p></noscript>
        </div>
      </section>
    HTML
  ))
end

# Reviews page: session reviews in _reviews/reviews.json (made by _reviews/import.py from an
# exported CSV). Each distinct review text is shown once; the totals count every review.
reviews = JSON.parse(read("_reviews/reviews.json"))
r_total = reviews.size
r_avg = format("%.2f", reviews.sum { |r| r["stars"] } / r_total.to_f).sub(/0$/, "")
r_since = reviews.map { |r| r["date"][0, 4] }.min
seen = {}
shown = reviews.select { |r| seen[r["text"]] ? false : (seen[r["text"]] = true) }
# Prefer a named reviewer over "Anonymous" for a repeated text.
shown = shown.map { |r| reviews.find { |x| x["text"] == r["text"] && x["name"] != "Anonymous" } || r }
r_types = ["Coding", "System design", "Behavioral", "Senior & manager"].select { |t| reviews.any? { |r| r["type"] == t } }
r_count = ->(t) { reviews.count { |r| r["type"] == t } }
stars = ->(n) { %(<span class="r-stars" aria-label="#{n} out of 5 stars">#{"★" * n}#{%(<span class="r-off">#{"★" * (5 - n)}</span>) if n < 5}</span>) }
r_filters = [%(<button class="filter" type="button" data-rfilter="all" aria-pressed="true">All<span>#{shown.size}</span></button>)] +
  r_types.map { |t| %(<button class="filter" type="button" data-rfilter="#{h(t)}" aria-pressed="false">#{h(t)}<span>#{shown.count { |r| r["type"] == t }}</span></button>) }
r_cards = shown.map do |r|
  initials = r["name"] == "Anonymous" ? "A" : r["name"][0].upcase
  <<~HTML
    <figure class="r-card" data-type="#{h(r["type"])}">
      <div class="r-top">#{stars.(r["stars"])}<span class="r-type">#{h(r["type"])}</span></div>
      <blockquote><p>“#{h(r["text"])}”</p></blockquote>
      <figcaption><span class="t-av">#{h(initials)}</span><span><strong>#{h(r["name"])}</strong><small>#{Date.parse(r["date"]).strftime("%b %Y")}</small></span></figcaption>
    </figure>
  HTML
end
write("reviews/reviews.css", read("_reviews/reviews.css"))
write("reviews/reviews.js", read("_reviews/reviews.js"))
write("reviews/index.html", page.call(
  title: "Reviews — Crack Tech",
  description: "#{r_total} reviews from engineers who booked mock interviews with Prakhar since #{r_since}: coding, system design and behavioral. Average #{r_avg} out of 5.",
  path: "/reviews/",
  header: header_for.call("/reviews/", "Reviews"),
  styles: ["/reviews/reviews.css?v=#{ver.(read("_reviews/reviews.css"))}"],
  scripts: ["/reviews/reviews.js?v=#{ver.(read("_reviews/reviews.js"))}"],
  body: <<~HTML
    <div class="wrap">
      <div class="blog-head">
        <div class="kicker">Reviews</div>
        <h1>#{r_total} reviews. <em>#{r_avg}&nbsp;out&nbsp;of&nbsp;5.</em></h1>
        <p class="lede">From engineers who booked mock interviews with Prakhar since #{r_since}, in their own words: coding, system design and behavioral rounds.</p>
      </div>
      <div class="r-stats" aria-label="Review totals">
        <div><b>#{r_total}</b><span>reviews</span></div>
        <div><b>#{r_avg}★</b><span>average rating</span></div>
        #{r_types.first(3).map { |t| %(<div><b>#{r_count.(t)}</b><span>#{h(t.downcase)} rounds</span></div>) }.join}
      </div>
      <div class="filters" role="group" aria-label="Filter by session type">#{r_filters.join}</div>
      <div class="r-grid">
    #{r_cards.join}
      </div>
      <p class="r-note">Each review text is shown once; reviews that repeat the same words are counted in the totals above.</p>
      <div class="article-cta">
        <h2>Want feedback like this?</h2>
        <p>Book a free 15-minute call, or try a free 45-minute practice session first.</p>
        <a class="btn btn-primary" href="/#book">Book a free call <span class="arr">→</span></a>
        <a class="btn btn-outline" href="/practice/">Practise for free</a>
      </div>
    </div>
  HTML
))

puts "Built #{posts.size} articles in blog/, the practice page in practice/, the reviews page in reviews/ and the culture-fit tests in practice/culture-fit/ and practice/amazon-behavioral/"
