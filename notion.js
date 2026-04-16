export default {
  async fetch(request) {
    const url = new URL(request.url)

    const NOTION_DOMAIN = "morning-lamprey-bb3.notion.site"

    let response = await fetch(`https://${NOTION_DOMAIN}${url.pathname}${url.search}`, {
      headers: request.headers
    })

    // HTML만 rewrite
    const contentType = response.headers.get("content-type") || ""

    if (contentType.includes("text/html")) {
      return new HTMLRewriter()
      .on("a", new AttributeRewriter("href", NOTION_DOMAIN, url.hostname))
      .on("img", new AttributeRewriter("src", NOTION_DOMAIN, url.hostname))
      .on("script", new AttributeRewriter("src", NOTION_DOMAIN, url.hostname))
      .on("link", new AttributeRewriter("href", NOTION_DOMAIN, url.hostname))
      .transform(response)
    }

    return response
  }
}

class AttributeRewriter {
  constructor(attribute, from, to) {
    this.attribute = attribute
    this.from = from
    this.to = to
  }

  element(element) {
    const value = element.getAttribute(this.attribute)
    if (value && value.includes(this.from)) {
      element.setAttribute(this.attribute, value.replace(this.from, this.to))
    }
  }
}