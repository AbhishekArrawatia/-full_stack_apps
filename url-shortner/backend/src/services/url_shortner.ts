import {prisma} from '../lib/prisma.js'
export const addNewUrl = async (oldUrl: string, code: string) => {
    const url = await prisma.url.findFirst({
        where: {
            original: oldUrl
        }
    })

    if (url) {
        return url.short_code;
    }

    const newUrl = await prisma.url.create({
        data: {
            original: oldUrl,
            short_code: code,
            clicks: 0,
        }
    })

    return newUrl.short_code;
}

export const findUrl = async(code: string) => {

    const url = await prisma.url.findFirst({
        where: {
            short_code: code
        }
    })
    if (url?.clicks) {

        await prisma.url.update({
            where: {
                short_code: code
            },
            data: {
                clicks: url?.clicks + 1
            }
        })
    }

    return url?.original;
}