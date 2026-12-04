import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import BSNrecords from '../../src/BSNrecords.json'

const srcDir = join(import.meta.dirname, '../../src')
const indexHtml = readFileSync(join(srcDir, 'index.html'), 'utf8')

describe('BSNrecords.json', () => {
    const { records } = BSNrecords

    // AppML fills these {{placeholders}} in the card template from each record.
    const templateFields = [...new Set([...indexHtml.matchAll(/\{\{(\w+)\}\}/g)].map(m => m[1]))]

    it('has records for the card grid', () => {
        expect(records.length).toBeGreaterThan(0)
        expect(templateFields.length).toBeGreaterThan(0)
    })

    it.each(records.map(r => [r.SiteName, r]))('%s supplies every field the card template uses', (_name, record) => {
        for (const field of templateFields) {
            expect(record[field], field).toEqual(expect.any(String))
            expect(record[field].trim(), field).not.toBe('')
        }
    })

    it.each(records.map(r => [r.SiteName, r.SiteIcon]))('%s icon %s exists in src/images/sitelogos', (_name, icon) => {
        expect(existsSync(join(srcDir, 'images/sitelogos', icon))).toBe(true)
    })
})

describe('bsnStatus.js', () => {
    async function loadApp() {
        // The script captures #aboutBSN when it loads, so the page markup
        // has to be in place before each fresh import.
        const page = new DOMParser().parseFromString(indexHtml, 'text/html')
        document.body.innerHTML = page.body.innerHTML
        document.body.removeAttribute('style')
        vi.resetModules()
        await import('../../src/bsnStatus.js')
    }

    beforeEach(loadApp)

    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('exposes the data and controller under the names the AppML template looks up', () => {
        const container = document.querySelector('[appml-data]')

        expect(window[container.getAttribute('appml-data')]).toEqual(BSNrecords)
        expect(window[container.getAttribute('appml-controller')]).toEqual(expect.any(Function))
    })

    it('loadColorpicker applies the typed colour to the page background', () => {
        document.getElementById('inputColor').value = 'rgb(12, 34, 56)'

        window.loadColorpicker()

        expect(document.body.style.backgroundColor).toBe('rgb(12, 34, 56)')
    })

    it('closes the About modal when the backdrop is clicked, but not its content', () => {
        const modal = document.getElementById('aboutBSN')
        modal.style.display = 'block'

        modal.querySelector('.w3-modal-content').click()
        expect(modal.style.display).toBe('block')

        modal.click()
        expect(modal.style.display).toBe('none')
    })

    it('starts lazy image loading and the weather lookup only once AppML is done', async () => {
        const lazy = vi.spyOn($.fn, 'Lazy').mockImplementation(function () { return this })
        const weather = vi.spyOn($, 'simpleWeather').mockImplementation(() => {})

        window.myFormController({ message: 'ready' })
        window.myFormController({ message: 'loaded' })
        await new Promise(resolve => setTimeout(resolve, 0))
        expect(lazy).not.toHaveBeenCalled()
        expect(weather).not.toHaveBeenCalled()

        window.myFormController({ message: 'done' })

        expect(weather).toHaveBeenCalledOnce()
        await vi.waitFor(() => expect(lazy).toHaveBeenCalledOnce())
        const images = lazy.mock.contexts[0]
        expect(images.toArray()).toEqual([...document.querySelectorAll('img.lazy')])
        expect(lazy).toHaveBeenCalledWith(expect.objectContaining({ effect: 'fadeIn' }))
    })
})
